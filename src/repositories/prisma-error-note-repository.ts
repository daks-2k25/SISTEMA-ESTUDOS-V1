import type { Prisma, PrismaClient } from "@prisma/client";
import {
  isErrorCategory,
  type ErrorNote,
  type ErrorNoteFilter,
  type NewErrorNote,
} from "@/domain/error-note";
import type { ErrorNoteRepository } from "@/repositories/error-note-repository";

const WITH_DAY = { studyDay: { select: { dayNumber: true } } } satisfies Prisma.ErrorNoteInclude;

type ErrorNoteRow = Prisma.ErrorNoteGetPayload<{ include: typeof WITH_DAY }>;

const NEWEST_FIRST: Prisma.ErrorNoteOrderByWithRelationInput[] = [{ createdAt: "desc" }, { id: "asc" }];

function toErrorNote(row: ErrorNoteRow): ErrorNote {
  return {
    id: row.id,
    studyDayId: row.studyDayId,
    dayNumber: row.studyDay?.dayNumber ?? null,
    courseLesson: row.courseLesson,
    title: row.title,
    description: row.description,
    category: isErrorCategory(row.category) ? row.category : "OUTRO",
    codeWrong: row.codeWrong,
    codeRight: row.codeRight,
    timesRepeated: row.timesRepeated,
    flashcardId: row.flashcardId,
    createdAt: row.createdAt,
  };
}

function filterWhere(filter: ErrorNoteFilter): Prisma.ErrorNoteWhereInput {
  const search = filter.search.trim();
  return {
    ...(filter.category ? { category: filter.category } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };
}

export class PrismaErrorNoteRepository implements ErrorNoteRepository {
  constructor(private readonly client: PrismaClient) {}

  async findAll(): Promise<ErrorNote[]> {
    const rows = await this.client.errorNote.findMany({ include: WITH_DAY, orderBy: NEWEST_FIRST });
    return rows.map(toErrorNote);
  }

  async findMany(filter: ErrorNoteFilter): Promise<ErrorNote[]> {
    const rows = await this.client.errorNote.findMany({
      where: filterWhere(filter),
      include: WITH_DAY,
      orderBy: NEWEST_FIRST,
    });
    return rows.map(toErrorNote);
  }

  async findById(id: string): Promise<ErrorNote | null> {
    const row = await this.client.errorNote.findUnique({ where: { id }, include: WITH_DAY });
    return row ? toErrorNote(row) : null;
  }

  async create(data: NewErrorNote): Promise<ErrorNote> {
    const row = await this.client.errorNote.create({ data, include: WITH_DAY });
    return toErrorNote(row);
  }

  async incrementRepeated(id: string): Promise<ErrorNote> {
    const row = await this.client.errorNote.update({
      where: { id },
      data: { timesRepeated: { increment: 1 } },
      include: WITH_DAY,
    });
    return toErrorNote(row);
  }

  async linkFlashcard(id: string, flashcardId: string): Promise<void> {
    await this.client.errorNote.update({ where: { id }, data: { flashcardId } });
  }
}
