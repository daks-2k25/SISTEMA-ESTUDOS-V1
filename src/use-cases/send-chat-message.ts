import {
  CHAT_BUSY_MESSAGE,
  CHAT_DAILY_LIMIT,
  CHAT_GENERIC_ERROR_MESSAGE,
  CHAT_LIMIT_MESSAGE,
  CHAT_LOCK_MS,
  CHAT_NOTES_MAX_LENGTH,
  CHAT_RESPONSE_TIMEOUT_MS,
  CHAT_SUMMARY_MAX_LENGTH,
  CHAT_TOOLS_LOCK_MS,
  CHAT_TOOLS_TIMEOUT_MS,
  CHAT_UNAVAILABLE_MESSAGE,
  type ChatAssistant,
  type ChatThread,
  type ChatTurn,
} from "@/domain/chat";
import { isSlowChatModel, type ChatModelId } from "@/domain/chat-models";
import { ChatProviderError, type ChatFailureKind, type ChatProvider } from "@/domain/chat-provider";
import type { StudyDay } from "@/domain/study-day";
import type { GeneratedQuizRepository } from "@/repositories/generated-quiz-repositories";
import type {
  ChatAssistantRepository,
  ChatThreadRepository,
  ChatUsageRepository,
} from "@/repositories/chat-repositories";
import { calendarDateKey } from "@/services/dates";
import { chooseDayNumber } from "@/services/day-selection";
import {
  appendNotes,
  buildSystemInstruction,
  describeDayContext,
  truncateText,
} from "@/services/chat-instruction";
import { buildQuizHistoryContext } from "@/services/quiz-dedupe";
import { encodeStreamError } from "@/services/chat-stream-protocol";
import { describeProposalsForModel, encodeProposal } from "@/services/chat-proposals";
import type { SystemToolbox } from "@/use-cases/chat-system-tools";
import { titleFromMessage } from "@/services/chat-thread-title";
import { getCourseSummary, type CourseSummaryRepositories } from "@/use-cases/get-course-summary";
import { knownQuizzes } from "@/use-cases/generated-quizzes";

export interface SendChatDependencies extends CourseSummaryRepositories {
  assistants: ChatAssistantRepository;
  threads: ChatThreadRepository;
  usage: ChatUsageRepository;
  provider: ChatProvider;
  generatedQuizzes: GeneratedQuizRepository;
  createSystemToolbox?: () => SystemToolbox;
}

export interface SendChatInput {
  threadId: string | null;
  assistantId: string | null;
  message: string;
  attachNotes: boolean;
  dayNumber: number | null;
  useSystem?: boolean;
  model?: ChatModelId | null;
}

export type SendChatResult =
  | { ok: true; threadId: string; stream: AsyncGenerator<string, void, void> }
  | { ok: false; status: number; error: string };

const FAILURE_MESSAGES: Record<ChatFailureKind, string> = {
  unavailable: CHAT_UNAVAILABLE_MESSAGE,
  quota: "A cota da IA acabou por agora. Tente novamente mais tarde.",
  blocked: "A IA bloqueou esta resposta pelo filtro de segurança. Reformule a pergunta.",
  timeout: "A resposta demorou demais. Tente novamente.",
  generic: CHAT_GENERIC_ERROR_MESSAGE,
};

const FAILURE_STATUS: Record<ChatFailureKind, number> = {
  unavailable: 503,
  quota: 429,
  blocked: 422,
  timeout: 504,
  generic: 502,
};

function failure(status: number, error: string): SendChatResult {
  return { ok: false, status, error };
}

function failureKindOf(error: unknown, timedOut: boolean): ChatFailureKind {
  if (timedOut) return "timeout";
  return error instanceof ChatProviderError ? error.kind : "generic";
}

interface ResolvedTarget {
  assistant: ChatAssistant;
  thread: ChatThread | null;
}

async function resolveTarget(deps: SendChatDependencies, input: SendChatInput): Promise<ResolvedTarget | SendChatResult> {
  if (input.threadId) {
    const thread = await deps.threads.findById(input.threadId);
    if (!thread) return failure(404, "Conversa não encontrada.");
    const assistant = thread.assistantId ? await deps.assistants.findById(thread.assistantId) : null;
    if (!assistant) return failure(409, "Este assistente foi removido. Comece uma nova conversa com outro assistente.");
    return { assistant, thread };
  }
  const assistant = input.assistantId ? await deps.assistants.findById(input.assistantId) : null;
  return assistant ? { assistant, thread: null } : failure(404, "Assistente não encontrado.");
}

function isFailure(value: ResolvedTarget | SendChatResult): value is SendChatResult {
  return "ok" in value;
}

interface DayContext {
  day: StudyDay | null;
  text: string | null;
}

async function loadDayContext(deps: SendChatDependencies, input: SendChatInput): Promise<DayContext> {
  const days = await deps.studyDays.findAll();
  const dayNumber = chooseDayNumber(input.dayNumber, days);
  const day = days.find((item) => item.dayNumber === dayNumber) ?? null;
  return { day, text: day ? describeDayContext(day) : null };
}

async function buildInstruction(
  deps: SendChatDependencies,
  assistant: ChatAssistant,
  dayText: string | null,
  now: Date,
  timeZone: string,
  systemAccess: boolean,
): Promise<string> {
  const summary = assistant.attachCourseSummary
    ? truncateText(await getCourseSummary(deps, now, timeZone), CHAT_SUMMARY_MAX_LENGTH)
    : null;
  return buildSystemInstruction({
    instruction: assistant.instruction,
    dayContext: assistant.useDayContext ? dayText : null,
    courseSummary: summary,
    quizHistory: assistant.quizGenerator ? buildQuizHistoryContext(await knownQuizzes(deps)) : null,
    systemAccess,
  });
}

function toProviderTurns(recent: ChatTurn[], notesMessage: string): ChatTurn[] {
  return recent.map((turn, index) => (index === recent.length - 1 ? { ...turn, content: notesMessage } : turn));
}

async function* relay(
  deps: SendChatDependencies,
  threadId: string,
  dateKey: string,
  chunks: AsyncIterator<string>,
  firstChunk: string,
  timeoutSignal: AbortSignal,
  now: () => Date,
  toolbox: SystemToolbox | null,
): AsyncGenerator<string, void, void> {
  let reply = firstChunk;
  try {
    yield firstChunk;
    for (let step = await chunks.next(); !step.done; step = await chunks.next()) {
      reply += step.value;
      yield step.value;
    }
    for (const proposal of toolbox?.proposals ?? []) {
      const block = encodeProposal(proposal);
      reply += block;
      yield block;
    }
  } catch (error) {
    const kind = failureKindOf(error, timeoutSignal.aborted);
    yield encodeStreamError(FAILURE_MESSAGES[kind]);
  } finally {
    if (reply.trim() !== "") await deps.threads.addMessage(threadId, "ASSISTANT", reply);
    await deps.threads.touch(threadId, now());
    await deps.usage.release(dateKey);
  }
}

async function readFirstChunk(chunks: AsyncIterator<string>): Promise<string> {
  const first = await chunks.next();
  if (first.done) throw new ChatProviderError("blocked");
  return first.value;
}

export async function sendChatMessage(
  deps: SendChatDependencies,
  input: SendChatInput,
  requestSignal: AbortSignal,
  now: Date,
  timeZone: string,
): Promise<SendChatResult> {
  if (!deps.provider.isConfigured()) return failure(503, CHAT_UNAVAILABLE_MESSAGE);

  const target = await resolveTarget(deps, input);
  if (isFailure(target)) return target;

  const dateKey = calendarDateKey(now, timeZone);
  const toolbox = input.useSystem ? (deps.createSystemToolbox?.() ?? null) : null;
  const model = input.model ?? null;
  const needsMoreTime = toolbox !== null || isSlowChatModel(model);
  const lockMs = needsMoreTime ? CHAT_TOOLS_LOCK_MS : CHAT_LOCK_MS;
  const claim = await deps.usage.claim(dateKey, CHAT_DAILY_LIMIT, now, new Date(now.getTime() + lockMs));
  if (claim === "limit") return failure(429, CHAT_LIMIT_MESSAGE);
  if (claim === "busy") return failure(409, CHAT_BUSY_MESSAGE);

  try {
    const { assistant } = target;
    const thread =
      target.thread ??
      (await deps.threads.create({
        title: titleFromMessage(input.message),
        assistantId: assistant.id,
        assistantName: assistant.name,
      }));
    await deps.threads.addMessage(thread.id, "USER", input.message);

    const dayContext = await loadDayContext(deps, input);
    const systemInstruction = await buildInstruction(deps, assistant, dayContext.text, now, timeZone, toolbox !== null);
    const recent = await deps.threads.findRecentMessages(thread.id, assistant.historyLimit);
    const notes = input.attachNotes ? appendNotes(input.message, dayContext.day?.notes ?? null, CHAT_NOTES_MAX_LENGTH) : input.message;
    const turns = toProviderTurns(
      recent.map((message) => ({ role: message.role, content: describeProposalsForModel(message.content) })),
      notes,
    );

    const timeoutSignal = AbortSignal.timeout(needsMoreTime ? CHAT_TOOLS_TIMEOUT_MS : CHAT_RESPONSE_TIMEOUT_MS);
    const signal = AbortSignal.any([requestSignal, timeoutSignal]);
    const chunks = deps.provider.stream({ systemInstruction, turns, signal, tools: toolbox ?? undefined, model: model ?? undefined })[Symbol.asyncIterator]();

    let firstChunk: string;
    try {
      firstChunk = await readFirstChunk(chunks);
    } catch (error) {
      const kind = failureKindOf(error, timeoutSignal.aborted);
      await deps.usage.release(dateKey);
      return failure(FAILURE_STATUS[kind], FAILURE_MESSAGES[kind]);
    }

    return { ok: true, threadId: thread.id, stream: relay(deps, thread.id, dateKey, chunks, firstChunk, timeoutSignal, () => new Date(), toolbox) };
  } catch {
    await deps.usage.release(dateKey);
    return failure(500, CHAT_GENERIC_ERROR_MESSAGE);
  }
}
