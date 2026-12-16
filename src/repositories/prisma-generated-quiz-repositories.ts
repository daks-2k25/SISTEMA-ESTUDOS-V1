import type { GeneratedQuiz as QuizRow, PrismaClient, QuizErrorLink as LinkRow, QuizQuestionResult as ResultRow } from "@prisma/client";
import type { FlashcardErrorSource, GeneratedQuiz, NewGeneratedQuiz, NewQuizErrorLink, NewQuizQuestionResult, QuizErrorLink, QuizErrorLinkWithColumn, QuizQuestionResult } from "@/domain/generated-quiz";
import { parseQuiz, serializeQuiz } from "@/lib/json-mappers";
import type { GeneratedQuizRepository, QuizErrorLinkRepository } from "@/repositories/generated-quiz-repositories";

function toGeneratedQuiz(row: QuizRow): GeneratedQuiz | null {
  const quiz = parseQuiz(row.content);
  if (!quiz) return null;
  return {
    id: row.id,
    studyDayId: row.studyDayId,
    kind: row.kind,
    topic: row.topic,
    title: row.title,
    quiz,
    sourceQuizId: row.sourceQuizId,
    bestScore: row.bestScore,
    attempts: row.attempts,
    createdAt: row.createdAt,
  };
}

function toResult(row: ResultRow): QuizQuestionResult {
  return {
    id: row.id,
    quizId: row.quizId,
    questionId: row.questionId,
    prompt: row.prompt,
    correct: row.correct,
    chosenOptionId: row.chosenOptionId,
    attempt: row.attempt,
    createdAt: row.createdAt,
  };
}

function toLink(row: LinkRow): QuizErrorLink {
  return {
    id: row.id,
    cardId: row.cardId,
    quizId: row.quizId,
    questionId: row.questionId,
    flashcardId: row.flashcardId,
    flashcardPassedAt: row.flashcardPassedAt,
    flashcardDismissed: row.flashcardDismissed,
  };
}

function present<Item>(items: Array<Item | null>): Item[] {
  return items.filter((item): item is Item => item !== null);
}

export class PrismaGeneratedQuizRepository implements GeneratedQuizRepository {
  constructor(private readonly client: PrismaClient) {}

  async findAll(): Promise<GeneratedQuiz[]> {
    const rows = await this.client.generatedQuiz.findMany({ orderBy: { createdAt: "desc" } });
    return present(rows.map(toGeneratedQuiz));
  }

  async findById(id: string): Promise<GeneratedQuiz | null> {
    const row = await this.client.generatedQuiz.findUnique({ where: { id } });
    return row ? toGeneratedQuiz(row) : null;
  }

  async create(data: NewGeneratedQuiz): Promise<GeneratedQuiz> {
    const { quiz, ...fields } = data;
    const row = await this.client.generatedQuiz.create({ data: { ...fields, content: serializeQuiz(quiz) ?? "" } });
    const created = toGeneratedQuiz(row);
    if (!created) throw new Error("Quiz gerado inválido");
    return created;
  }

  async registerAttempt(id: string, score: number, results: NewQuizQuestionResult[]): Promise<void> {
    await this.client.$transaction(async (tx) => {
      const current = await tx.generatedQuiz.findUniqueOrThrow({ where: { id } });
      await tx.generatedQuiz.update({
        where: { id },
        data: { attempts: { increment: 1 }, bestScore: Math.max(current.bestScore ?? 0, score) },
      });
      await tx.quizQuestionResult.createMany({ data: results });
    });
  }

  async findResults(quizId: string): Promise<QuizQuestionResult[]> {
    const rows = await this.client.quizQuestionResult.findMany({ where: { quizId }, orderBy: { createdAt: "asc" } });
    return rows.map(toResult);
  }

  async findAllResults(): Promise<QuizQuestionResult[]> {
    return (await this.client.quizQuestionResult.findMany({ orderBy: { createdAt: "asc" } })).map(toResult);
  }
}

export class PrismaQuizErrorLinkRepository implements QuizErrorLinkRepository {
  constructor(private readonly client: PrismaClient) {}

  async findAll(): Promise<QuizErrorLink[]> {
    return (await this.client.quizErrorLink.findMany()).map(toLink);
  }

  async findByQuizId(quizId: string): Promise<QuizErrorLinkWithColumn[]> {
    const rows = await this.client.quizErrorLink.findMany({ where: { quizId }, include: { card: { select: { column: true } } } });
    return rows.map((row) => ({ ...toLink(row), column: row.card.column }));
  }

  async findByCardId(cardId: string): Promise<QuizErrorLink | null> {
    const row = await this.client.quizErrorLink.findUnique({ where: { cardId } });
    return row ? toLink(row) : null;
  }

  async findFlashcardSources(): Promise<FlashcardErrorSource[]> {
    const rows = await this.client.quizErrorLink.findMany({
      where: { flashcardId: { not: null } },
      select: { flashcardId: true, card: { select: { description: true } } },
    });
    return rows.flatMap((row) =>
      row.flashcardId && row.card.description ? [{ flashcardId: row.flashcardId, explanation: row.card.description }] : [],
    );
  }

  async create(link: NewQuizErrorLink): Promise<void> {
    await this.client.quizErrorLink.create({ data: link });
  }

  async attachFlashcard(linkId: string, flashcardId: string): Promise<void> {
    await this.client.quizErrorLink.update({
      where: { id: linkId },
      data: { flashcardId, flashcardPassedAt: null, flashcardDismissed: false },
    });
  }

  async dismissFlashcard(linkId: string): Promise<void> {
    await this.client.quizErrorLink.update({ where: { id: linkId }, data: { flashcardDismissed: true } });
  }

  async markFlashcardPassed(flashcardId: string, at: Date): Promise<void> {
    await this.client.quizErrorLink.updateMany({
      where: { flashcardId, flashcardPassedAt: null },
      data: { flashcardPassedAt: at },
    });
  }
}
