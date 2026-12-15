import type { Quiz } from "@/domain/quiz";

export const GENERATED_QUIZ_KINDS = ["EXTRA", "REFORCO"] as const;

export type GeneratedQuizKind = (typeof GENERATED_QUIZ_KINDS)[number];

export const GEMINI_CARD_LABEL = "Adicionado por Gemini";
export const GEMINI_CARD_COLOR = "lilas";
export const QUIZ_CARD_DETAIL_MAX_LENGTH = 1_500;
export const QUIZ_HISTORY_PROMPT_LIMIT = 60;
export const QUIZ_HISTORY_PROMPT_LENGTH = 120;

export interface NewGeneratedQuiz {
  studyDayId: string;
  kind: GeneratedQuizKind;
  topic: string;
  title: string;
  quiz: Quiz;
  sourceQuizId: string | null;
}

export interface GeneratedQuiz extends NewGeneratedQuiz {
  id: string;
  bestScore: number | null;
  attempts: number;
  createdAt: Date;
}

export interface QuizQuestionResult {
  id: string;
  quizId: string;
  questionId: string;
  prompt: string;
  correct: boolean;
  chosenOptionId: string;
  attempt: number;
  createdAt: Date;
}

export type NewQuizQuestionResult = Omit<QuizQuestionResult, "id" | "createdAt">;

export interface QuizErrorLink {
  id: string;
  cardId: string;
  quizId: string;
  questionId: string;
}

export interface QuizErrorLinkWithColumn extends QuizErrorLink {
  column: string;
}
