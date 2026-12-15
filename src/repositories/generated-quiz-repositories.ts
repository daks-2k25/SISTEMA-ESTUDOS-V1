import type {
  GeneratedQuiz,
  NewGeneratedQuiz,
  NewQuizQuestionResult,
  QuizErrorLink,
  QuizErrorLinkWithColumn,
  QuizQuestionResult,
} from "@/domain/generated-quiz";

export interface GeneratedQuizRepository {
  findAll(): Promise<GeneratedQuiz[]>;
  findById(id: string): Promise<GeneratedQuiz | null>;
  create(data: NewGeneratedQuiz): Promise<GeneratedQuiz>;
  registerAttempt(id: string, score: number, results: NewQuizQuestionResult[]): Promise<void>;
  findResults(quizId: string): Promise<QuizQuestionResult[]>;
  findAllResults(): Promise<QuizQuestionResult[]>;
}

export interface QuizErrorLinkRepository {
  findAll(): Promise<QuizErrorLink[]>;
  findByQuizId(quizId: string): Promise<QuizErrorLinkWithColumn[]>;
  create(link: Omit<QuizErrorLink, "id">): Promise<void>;
}
