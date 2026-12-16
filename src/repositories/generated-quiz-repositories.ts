import type {
  GeneratedQuiz,
  FlashcardErrorSource,
  NewGeneratedQuiz,
  NewQuizErrorLink,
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
  findByCardId(cardId: string): Promise<QuizErrorLink | null>;
  findFlashcardSources(): Promise<FlashcardErrorSource[]>;
  create(link: NewQuizErrorLink): Promise<void>;
  attachFlashcard(linkId: string, flashcardId: string): Promise<void>;
  dismissFlashcard(linkId: string): Promise<void>;
  markFlashcardPassed(flashcardId: string, at: Date): Promise<void>;
}
