import type { ErrorNote } from "@/domain/error-note";
import type { Flashcard } from "@/domain/flashcard";
import type { GeneratedQuiz } from "@/domain/generated-quiz";
import type { KanbanCard } from "@/domain/kanban";
import type { ErrorNoteRepository } from "@/repositories/error-note-repository";
import type { FlashcardRepository } from "@/repositories/flashcard-repository";
import type { GeneratedQuizRepository } from "@/repositories/generated-quiz-repositories";
import type { KanbanCardRepository } from "@/repositories/kanban-card-repository";

export interface LessonFolderDependencies {
  kanbanCards: KanbanCardRepository;
  flashcards: FlashcardRepository;
  errorNotes: ErrorNoteRepository;
  generatedQuizzes: GeneratedQuizRepository;
}

export interface LessonFolder {
  cards: { items: Array<Pick<KanbanCard, "id" | "title"> & { done: boolean }>; done: number; pending: number };
  flashcards: Array<Pick<Flashcard, "id" | "question" | "answer">>;
  errors: Array<Pick<ErrorNote, "id" | "title" | "timesRepeated">>;
  quizzes: Array<Pick<GeneratedQuiz, "id" | "title" | "bestScore" | "attempts">>;
  isEmpty: boolean;
}

const DONE_COLUMN = "FEITO";

export async function getLessonFolder(deps: LessonFolderDependencies, studyDayId: string): Promise<LessonFolder> {
  const [cards, flashcards, notes, quizzes] = await Promise.all([
    deps.kanbanCards.findByStudyDayId(studyDayId),
    deps.flashcards.findByStudyDayId(studyDayId),
    deps.errorNotes.findAll(),
    deps.generatedQuizzes.findAll(),
  ]);
  const items = cards
    .map((card) => ({ id: card.id, title: card.title, done: card.column === DONE_COLUMN }))
    .sort((first, second) => Number(first.done) - Number(second.done));
  const done = items.filter((item) => item.done).length;
  const folder = {
    cards: { items, done, pending: items.length - done },
    flashcards: flashcards.map(({ id, question, answer }) => ({ id, question, answer })),
    errors: notes
      .filter((note) => note.studyDayId === studyDayId)
      .sort((first, second) => second.timesRepeated - first.timesRepeated)
      .map(({ id, title, timesRepeated }) => ({ id, title, timesRepeated })),
    quizzes: quizzes
      .filter((quiz) => quiz.studyDayId === studyDayId)
      .map(({ id, title, bestScore, attempts }) => ({ id, title, bestScore, attempts })),
  };
  const total = items.length + folder.flashcards.length + folder.errors.length + folder.quizzes.length;
  return { ...folder, isEmpty: total === 0 };
}
