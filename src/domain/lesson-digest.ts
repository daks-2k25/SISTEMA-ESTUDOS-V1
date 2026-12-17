import type { ErrorCategory } from "@/domain/error-note";
import type { KanbanColumnId, KanbanColumnOption } from "@/domain/kanban";
import type { QuizQuestion } from "@/domain/quiz";

export const DIGEST_SECTION_LIMIT = 15;
export const DIGEST_MATERIAL_MAX_LENGTH = 24_000;

export interface DigestCard {
  title: string;
  description: string | null;
  column: KanbanColumnId;
}

export interface DigestFlashcard {
  question: string;
  answer: string;
}

export interface DigestError {
  title: string;
  description: string;
  category: ErrorCategory;
  codeWrong: string | null;
  codeRight: string | null;
  repeatsErrorId: string | null;
}

export interface DigestQuiz {
  title: string;
  questions: QuizQuestion[];
}

export interface LessonDigest {
  cards: DigestCard[];
  flashcards: DigestFlashcard[];
  errors: DigestError[];
  quiz: DigestQuiz | null;
}

export interface KnownError {
  id: string;
  title: string;
  timesRepeated: number;
}

export interface DigestDay {
  dayNumber: number;
  topic: string;
}

export interface LessonAnalysis {
  digest: LessonDigest;
  columns: KanbanColumnOption[];
  knownErrors: KnownError[];
  days: DigestDay[];
  suggestedDayNumber: number | null;
}

export interface LessonSaveResult {
  cards: number;
  flashcards: number;
  skippedFlashcards: number;
  newErrors: number;
  repeatedErrors: number;
  quizQuestions: number;
  skippedQuizQuestions: number;
}
