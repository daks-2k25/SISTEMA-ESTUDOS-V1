import { GEMINI_CARD_COLOR, GEMINI_CARD_LABEL } from "@/domain/generated-quiz";
import { InvalidInputError, NotFoundError } from "@/domain/errors";
import { CARD_TITLE_MAX_LENGTH, NOTE_CARD_DETAIL_MAX_LENGTH, type KanbanCard } from "@/domain/kanban";
import type { FlashcardRepository } from "@/repositories/flashcard-repository";
import type { KanbanCardRepository } from "@/repositories/kanban-card-repository";
import type { StudyDayRepository } from "@/repositories/study-day-repository";
import { truncateText } from "@/services/chat-instruction";
import { chooseDayNumber } from "@/services/day-selection";
import { planImport } from "@/services/flashcard-import-plan";
import { createFlashcard } from "@/use-cases/create-flashcard";
import { createKanbanCard } from "@/use-cases/kanban";

const KANBAN_START_COLUMN = "PARA_ESTUDAR";

export interface ReplyToKanbanInput {
  question: string;
  reply: string;
}

export async function addReplyToKanban(repository: KanbanCardRepository, input: ReplyToKanbanInput): Promise<KanbanCard> {
  const title = truncateText(input.question.replace(/\s+/g, " ").trim(), CARD_TITLE_MAX_LENGTH);
  return createKanbanCard(
    repository,
    {
      title: title || "Dúvida do chat",
      description: truncateText(input.reply.trim(), NOTE_CARD_DETAIL_MAX_LENGTH) || null,
      referenceUrl: null,
      sectionKey: null,
      label: GEMINI_CARD_LABEL,
      labelColor: GEMINI_CARD_COLOR,
    },
    KANBAN_START_COLUMN,
  );
}

export interface ReplyFlashcardRepositories {
  studyDays: StudyDayRepository;
  flashcards: FlashcardRepository;
}

export interface ReplyFlashcardInput {
  question: string;
  answer: string;
  dayNumber: number | null;
}

export async function saveReplyFlashcard(
  repositories: ReplyFlashcardRepositories,
  input: ReplyFlashcardInput,
  now: Date,
): Promise<void> {
  const days = await repositories.studyDays.findAll();
  const dayNumber = chooseDayNumber(input.dayNumber, days);
  const day = days.find((item) => item.dayNumber === dayNumber);
  if (!day) throw new NotFoundError("Dia de estudo");

  const existing = (await repositories.flashcards.findAll()).map((card) => ({
    studyDayId: card.studyDayId,
    question: card.question,
  }));
  const row = { line: 1, courseLesson: null, dayNumber: day.dayNumber, question: input.question, answer: input.answer, codeExample: null };
  const plan = planImport({ rows: [row], errors: [] }, [day], existing);
  if (plan.duplicates.length > 0) throw new InvalidInputError("Esta pergunta já existe nos flashcards deste dia.");

  await createFlashcard(repositories, { studyDayId: day.id, question: input.question, answer: input.answer, codeExample: "" }, now);
}
