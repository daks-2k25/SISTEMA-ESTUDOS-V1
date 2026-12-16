import { CHAT_BUSY_MESSAGE, CHAT_DAILY_LIMIT, CHAT_LIMIT_MESSAGE, CHAT_LOCK_MS, CHAT_RESPONSE_TIMEOUT_MS } from "@/domain/chat";
import type { ChatProvider } from "@/domain/chat-provider";
import { InvalidInputError, NotFoundError } from "@/domain/errors";
import type { QuizErrorLink } from "@/domain/generated-quiz";
import type { ChatUsageRepository } from "@/repositories/chat-repositories";
import type { FlashcardRepository } from "@/repositories/flashcard-repository";
import type { GeneratedQuizRepository, QuizErrorLinkRepository } from "@/repositories/generated-quiz-repositories";
import type { KanbanCardRepository } from "@/repositories/kanban-card-repository";
import type { StudyDayRepository } from "@/repositories/study-day-repository";
import { calendarDateKey } from "@/services/dates";
import {
  buildSuggestionRequest,
  parseSuggestion,
  SUGGESTION_SYSTEM_INSTRUCTION,
  type FlashcardSuggestion,
} from "@/services/error-flashcard-suggestion";
import { createFlashcard } from "@/use-cases/create-flashcard";

const UNAVAILABLE_MESSAGE = "A IA não conseguiu sugerir agora. Você pode escrever o flashcard à mão.";

export interface SuggestDependencies {
  errorLinks: QuizErrorLinkRepository;
  kanbanCards: KanbanCardRepository;
  provider: ChatProvider;
  usage: ChatUsageRepository;
}

export interface SaveDependencies {
  errorLinks: QuizErrorLinkRepository;
  generatedQuizzes: GeneratedQuizRepository;
  studyDays: StudyDayRepository;
  flashcards: FlashcardRepository;
}

async function requireLink(errorLinks: QuizErrorLinkRepository, cardId: string): Promise<QuizErrorLink> {
  const link = await errorLinks.findByCardId(cardId);
  if (!link) throw new NotFoundError("Erro do quiz");
  return link;
}

async function askProvider(provider: ChatProvider, request: string): Promise<FlashcardSuggestion | null> {
  const signal = AbortSignal.timeout(CHAT_RESPONSE_TIMEOUT_MS);
  let reply = "";
  const turns = [{ role: "USER" as const, content: request }];
  for await (const chunk of provider.stream({ systemInstruction: SUGGESTION_SYSTEM_INSTRUCTION, turns, signal })) {
    reply += chunk;
  }
  return parseSuggestion(reply);
}

export async function suggestErrorFlashcard(
  deps: SuggestDependencies,
  input: { cardId: string; avoid: string | null },
  now: Date,
  timeZone: string,
): Promise<FlashcardSuggestion> {
  await requireLink(deps.errorLinks, input.cardId);
  const card = (await deps.kanbanCards.findAll()).find((item) => item.id === input.cardId);
  if (!card) throw new NotFoundError("Card");
  if (!deps.provider.isConfigured()) throw new InvalidInputError(UNAVAILABLE_MESSAGE);

  const dateKey = calendarDateKey(now, timeZone);
  const claim = await deps.usage.claim(dateKey, CHAT_DAILY_LIMIT, now, new Date(now.getTime() + CHAT_LOCK_MS));
  if (claim === "limit") throw new InvalidInputError(CHAT_LIMIT_MESSAGE);
  if (claim === "busy") throw new InvalidInputError(CHAT_BUSY_MESSAGE);

  try {
    const material = card.description ?? card.title;
    const suggestion = await askProvider(deps.provider, buildSuggestionRequest(material, input.avoid));
    if (!suggestion) throw new InvalidInputError(UNAVAILABLE_MESSAGE);
    return suggestion;
  } catch (error) {
    if (error instanceof InvalidInputError) throw error;
    throw new InvalidInputError(UNAVAILABLE_MESSAGE);
  } finally {
    await deps.usage.release(dateKey);
  }
}

export async function saveErrorFlashcard(
  deps: SaveDependencies,
  input: { cardId: string; question: string; answer: string },
  now: Date,
): Promise<void> {
  const link = await requireLink(deps.errorLinks, input.cardId);
  if (link.flashcardId) throw new InvalidInputError("Este erro já tem um flashcard.");
  const quiz = await deps.generatedQuizzes.findById(link.quizId);
  if (!quiz) throw new NotFoundError("Quiz");

  const sameDay = await deps.flashcards.findByStudyDayId(quiz.studyDayId);
  const existing = sameDay.find((card) => card.question === input.question.trim());
  const flashcard =
    existing ?? (await createFlashcard(deps, { ...input, studyDayId: quiz.studyDayId, codeExample: "" }, now));
  await deps.errorLinks.attachFlashcard(link.id, flashcard.id);
}

export async function dismissErrorFlashcard(errorLinks: QuizErrorLinkRepository, cardId: string): Promise<void> {
  const link = await requireLink(errorLinks, cardId);
  await errorLinks.dismissFlashcard(link.id);
}
