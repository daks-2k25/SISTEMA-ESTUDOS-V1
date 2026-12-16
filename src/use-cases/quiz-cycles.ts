import type { ChatProvider } from "@/domain/chat-provider";
import { ChatProviderError } from "@/domain/chat-provider";
import { CHAT_LIMIT_MESSAGE, CHAT_BUSY_MESSAGE, CHAT_DAILY_LIMIT, CHAT_LOCK_MS, CHAT_RESPONSE_TIMEOUT_MS, CHAT_UNAVAILABLE_MESSAGE } from "@/domain/chat";
import { InvalidInputError, NotFoundError } from "@/domain/errors";
import type { Flashcard } from "@/domain/flashcard";
import type { GeneratedQuiz, QuizErrorLinkWithColumn, QuizQuestionResult } from "@/domain/generated-quiz";
import type { KanbanCard } from "@/domain/kanban";
import type { KanbanCardRepository } from "@/repositories/kanban-card-repository";
import type { ChatUsageRepository } from "@/repositories/chat-repositories";
import type { FlashcardRepository } from "@/repositories/flashcard-repository";
import type { QuizErrorLinkRepository } from "@/repositories/generated-quiz-repositories";
import { extractQuizJson } from "@/services/chat-reply-extract";
import { calendarDateKey } from "@/services/dates";
import { collectKnownPrompts, dropRepeatedQuestions } from "@/services/quiz-dedupe";
import { evaluateCycle, type CycleStatus } from "@/services/quiz-cycle";
import { parseQuizImport } from "@/services/quiz-import";
import { buildReinforcementRequest, REINFORCEMENT_SYSTEM_INSTRUCTION } from "@/services/quiz-reinforcement-prompt";
import { knownQuizzes, type GeneratedQuizDependencies } from "@/use-cases/generated-quizzes";

export interface CycleFlashcard {
  cardId: string;
  cardTitle: string | null;
  flashcard: { id: string; question: string; answer: string } | null;
}

export interface CyclePanel {
  flashcards: CycleFlashcard[];
  quizId: string;
  title: string;
  topic: string;
  kind: GeneratedQuiz["kind"];
  dayNumber: number | null;
  status: CycleStatus;
  reinforcementId: string | null;
}

export interface CycleDependencies extends GeneratedQuizDependencies {
  errorLinks: QuizErrorLinkRepository;
}

export interface ReinforcementDependencies extends CycleDependencies {
  provider: ChatProvider;
  usage: ChatUsageRepository;
}

function latestAttempt(results: QuizQuestionResult[]): QuizQuestionResult[] {
  const attempt = Math.max(0, ...results.map((result) => result.attempt));
  return results.filter((result) => result.attempt === attempt);
}

function currentReinforcement(source: GeneratedQuiz, quizzes: GeneratedQuiz[], attemptAt: Date): GeneratedQuiz | null {
  const candidates = quizzes.filter(
    (quiz) => quiz.kind === "REFORCO" && quiz.sourceQuizId === source.id && quiz.createdAt >= attemptAt,
  );
  return candidates.sort((first, second) => second.createdAt.getTime() - first.createdAt.getTime())[0] ?? null;
}

async function evaluateQuiz(deps: CycleDependencies, quiz: GeneratedQuiz, quizzes: GeneratedQuiz[], results: QuizQuestionResult[]) {
  const latest = latestAttempt(results.filter((result) => result.quizId === quiz.id));
  const wrongIds = latest.filter((result) => !result.correct).map((result) => result.questionId);
  const links = await deps.errorLinks.findByQuizId(quiz.id);
  const attemptAt = latest.reduce((newest, result) => (result.createdAt > newest ? result.createdAt : newest), new Date(0));
  return { wrongIds, links, status: evaluateCycle(wrongIds, links), reinforcement: currentReinforcement(quiz, quizzes, attemptAt) };
}

export interface CyclePanelDependencies extends CycleDependencies {
  flashcards: FlashcardRepository;
  kanbanCards: KanbanCardRepository;
}

function unresolvedFlashcards(
  wrongIds: string[],
  links: QuizErrorLinkWithColumn[],
  flashcards: Flashcard[],
  cards: KanbanCard[],
): CycleFlashcard[] {
  return links
    .filter((link) => wrongIds.includes(link.questionId) && !link.flashcardDismissed)
    .filter((link) => link.flashcardId === null || link.flashcardPassedAt === null)
    .map((link) => {
      const found = flashcards.find((item) => item.id === link.flashcardId);
      return {
        cardId: link.cardId,
        cardTitle: cards.find((card) => card.id === link.cardId)?.title ?? null,
        flashcard: found ? { id: found.id, question: found.question, answer: found.answer } : null,
      };
    });
}

export async function getCyclePanels(deps: CyclePanelDependencies): Promise<CyclePanel[]> {
  const [quizzes, results, days, flashcards, cards] = await Promise.all([
    deps.generatedQuizzes.findAll(),
    deps.generatedQuizzes.findAllResults(),
    deps.studyDays.findAll(),
    deps.flashcards.findAll(),
    deps.kanbanCards.findAll(),
  ]);
  const panels: CyclePanel[] = [];
  for (const quiz of quizzes.filter((item) => item.attempts > 0)) {
    const evaluated = await evaluateQuiz(deps, quiz, quizzes, results);
    const isClosed = evaluated.reinforcement !== null && evaluated.reinforcement.attempts > 0;
    if (evaluated.status.total === 0 || isClosed) continue;
    panels.push({
      quizId: quiz.id,
      title: quiz.title,
      topic: quiz.topic,
      kind: quiz.kind,
      dayNumber: days.find((day) => day.id === quiz.studyDayId)?.dayNumber ?? null,
      status: evaluated.status,
      reinforcementId: evaluated.reinforcement?.id ?? null,
      flashcards: unresolvedFlashcards(evaluated.wrongIds, evaluated.links, flashcards, cards),
    });
  }
  return panels;
}

function failureMessage(error: unknown): string {
  if (error instanceof ChatProviderError && error.kind === "unavailable") return CHAT_UNAVAILABLE_MESSAGE;
  if (error instanceof ChatProviderError && error.kind === "quota") return "A cota da IA acabou por agora. Tente novamente mais tarde.";
  return "Não foi possível gerar o quiz de reforço agora. Tente novamente.";
}

async function collectReply(provider: ChatProvider, instruction: string, request: string): Promise<string> {
  const signal = AbortSignal.timeout(CHAT_RESPONSE_TIMEOUT_MS);
  let reply = "";
  for await (const chunk of provider.stream({ systemInstruction: instruction, turns: [{ role: "USER", content: request }], signal })) {
    reply += chunk;
  }
  return reply;
}

export async function generateReinforcementQuiz(
  deps: ReinforcementDependencies,
  sourceQuizId: string,
  now: Date,
  timeZone: string,
): Promise<{ quizId: string }> {
  const source = await deps.generatedQuizzes.findById(sourceQuizId);
  if (!source) throw new NotFoundError("Quiz");

  const [quizzes, results] = await Promise.all([deps.generatedQuizzes.findAll(), deps.generatedQuizzes.findAllResults()]);
  const evaluated = await evaluateQuiz(deps, source, quizzes, results);
  if (evaluated.status.total === 0) throw new InvalidInputError("Este quiz não tem erros para reforçar.");
  if (evaluated.status.pending === 0 && evaluated.status.flashcardsPending > 0) {
    throw new InvalidInputError("Acerte os flashcards dos erros deste quiz (ou dispense os que não precisa) para liberar o reforço.");
  }
  if (!evaluated.status.unlocked) {
    throw new InvalidInputError("Estude todos os cards do quiz (coluna Feito no Kanban) para liberar o reforço.");
  }
  if (evaluated.reinforcement && evaluated.reinforcement.attempts === 0) return { quizId: evaluated.reinforcement.id };

  if (!deps.provider.isConfigured()) throw new InvalidInputError(CHAT_UNAVAILABLE_MESSAGE);
  const dateKey = calendarDateKey(now, timeZone);
  const claim = await deps.usage.claim(dateKey, CHAT_DAILY_LIMIT, now, new Date(now.getTime() + CHAT_LOCK_MS));
  if (claim === "limit") throw new InvalidInputError(CHAT_LIMIT_MESSAGE);
  if (claim === "busy") throw new InvalidInputError(CHAT_BUSY_MESSAGE);

  try {
    const wrongQuestions = source.quiz.questions.filter((question) => evaluated.wrongIds.includes(question.id));
    const day = await deps.studyDays.findById(source.studyDayId);
    const reply = await collectReply(
      deps.provider,
      REINFORCEMENT_SYSTEM_INSTRUCTION,
      buildReinforcementRequest({ topic: source.topic, courseLesson: day?.courseLesson ?? null, wrongQuestions }),
    );
    const json = extractQuizJson(reply);
    const imported = json ? parseQuizImport(json).quizzes[0] : undefined;
    if (!imported) throw new InvalidInputError("O Gemini não devolveu um quiz válido. Tente novamente.");

    const deduped = dropRepeatedQuestions(imported.quiz, collectKnownPrompts(await knownQuizzes(deps)));
    if (!deduped.quiz) throw new InvalidInputError("O Gemini repetiu perguntas antigas. Tente novamente.");

    const created = await deps.generatedQuizzes.create({
      studyDayId: source.studyDayId,
      kind: "REFORCO",
      topic: source.topic,
      title: "Reforço: " + source.title,
      quiz: deduped.quiz,
      sourceQuizId: source.id,
    });
    return { quizId: created.id };
  } catch (error) {
    if (error instanceof InvalidInputError) throw error;
    throw new InvalidInputError(failureMessage(error));
  } finally {
    await deps.usage.release(dateKey);
  }
}
