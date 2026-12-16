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
import { buildQuiz } from "@/services/quiz-fixtures";
import type { GeneratedQuizRepository, QuizErrorLinkRepository } from "@/repositories/generated-quiz-repositories";
import type { KanbanCardRepository } from "@/repositories/kanban-card-repository";

export class InMemoryGeneratedQuizRepository implements GeneratedQuizRepository {
  private quizzes: GeneratedQuiz[] = [];
  private results: QuizQuestionResult[] = [];
  private sequence = 0;

  async findAll(): Promise<GeneratedQuiz[]> {
    return this.quizzes.map((quiz) => ({ ...quiz }));
  }

  async findById(id: string): Promise<GeneratedQuiz | null> {
    const found = this.quizzes.find((quiz) => quiz.id === id);
    return found ? { ...found } : null;
  }

  async create(data: NewGeneratedQuiz): Promise<GeneratedQuiz> {
    this.sequence += 1;
    const quiz: GeneratedQuiz = { ...data, id: "quiz-gerado-" + this.sequence, bestScore: null, attempts: 0, createdAt: new Date("2026-12-01T12:00:00.000Z") };
    this.quizzes.push(quiz);
    return { ...quiz };
  }

  async registerAttempt(id: string, score: number, results: NewQuizQuestionResult[]): Promise<void> {
    const quiz = this.quizzes.find((item) => item.id === id);
    if (!quiz) throw new Error("Quiz não encontrado: " + id);
    quiz.attempts += 1;
    quiz.bestScore = Math.max(quiz.bestScore ?? 0, score);
    for (const result of results) {
      this.sequence += 1;
      this.results.push({ ...result, id: "resultado-" + this.sequence, createdAt: new Date("2026-12-01T12:00:00.000Z") });
    }
  }

  async findResults(quizId: string): Promise<QuizQuestionResult[]> {
    return this.results.filter((result) => result.quizId === quizId).map((result) => ({ ...result }));
  }

  async findAllResults(): Promise<QuizQuestionResult[]> {
    return this.results.map((result) => ({ ...result }));
  }
}

export class InMemoryQuizErrorLinkRepository implements QuizErrorLinkRepository {
  private links: QuizErrorLink[] = [];
  private sequence = 0;

  constructor(private readonly cards: KanbanCardRepository) {}

  async findAll(): Promise<QuizErrorLink[]> {
    return this.links.map((link) => ({ ...link }));
  }

  async findByQuizId(quizId: string): Promise<QuizErrorLinkWithColumn[]> {
    const existing = new Map((await this.cards.findAll()).map((card) => [card.id, card.column]));
    return this.links
      .filter((link) => link.quizId === quizId && existing.has(link.cardId))
      .map((link) => ({ ...link, column: existing.get(link.cardId) ?? "" }));
  }

  async findByCardId(cardId: string): Promise<QuizErrorLink | null> {
    const found = this.links.find((link) => link.cardId === cardId);
    return found ? { ...found } : null;
  }

  async findFlashcardSources(): Promise<FlashcardErrorSource[]> {
    const descriptions = new Map((await this.cards.findAll()).map((card) => [card.id, card.description]));
    return this.links.flatMap((link) => {
      const explanation = descriptions.get(link.cardId);
      return link.flashcardId && explanation ? [{ flashcardId: link.flashcardId, explanation }] : [];
    });
  }

  async create(link: NewQuizErrorLink): Promise<void> {
    this.sequence += 1;
    this.links.push({ ...link, id: "vinculo-" + this.sequence, flashcardId: null, flashcardPassedAt: null, flashcardDismissed: false });
  }

  async attachFlashcard(linkId: string, flashcardId: string): Promise<void> {
    this.patch((link) => link.id === linkId, { flashcardId, flashcardPassedAt: null, flashcardDismissed: false });
  }

  async dismissFlashcard(linkId: string): Promise<void> {
    this.patch((link) => link.id === linkId, { flashcardDismissed: true });
  }

  async markFlashcardPassed(flashcardId: string, at: Date): Promise<void> {
    this.patch((link) => link.flashcardId === flashcardId && link.flashcardPassedAt === null, { flashcardPassedAt: at });
  }

  private patch(matches: (link: QuizErrorLink) => boolean, changes: Partial<QuizErrorLink>): void {
    this.links = this.links.map((link) => (matches(link) ? { ...link, ...changes } : link));
  }
}

export function buildGeneratedQuiz(overrides: Partial<GeneratedQuiz> = {}): GeneratedQuiz {
  return {
    id: "quiz-gerado-1",
    studyDayId: "dia-1",
    kind: "EXTRA",
    topic: "Closures",
    title: "Closures na prática",
    quiz: buildQuiz(),
    sourceQuizId: null,
    bestScore: null,
    attempts: 0,
    createdAt: new Date("2026-12-01T12:00:00.000Z"),
    ...overrides,
  };
}

export function buildQuizResult(overrides: Partial<QuizQuestionResult> = {}): QuizQuestionResult {
  return {
    id: "resultado-1",
    quizId: "quiz-gerado-1",
    questionId: "q1",
    prompt: "O que uma closure guarda?",
    correct: false,
    chosenOptionId: "a",
    attempt: 1,
    createdAt: new Date("2026-12-01T12:00:00.000Z"),
    ...overrides,
  };
}
