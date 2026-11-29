import type { IdeaCard as IdeaCardRow, PrismaClient } from "@prisma/client";
import type { IdeaCard, IdeaCardFields, IdeaColumn } from "@/domain/idea";
import type { IdeaCardRepository } from "@/repositories/idea-card-repository";

function toIdeaCard(row: IdeaCardRow): IdeaCard {
  return {
    id: row.id,
    title: row.title,
    detail: row.detail,
    category: row.category,
    priority: row.priority,
    column: row.column,
    position: row.position,
    createdAt: row.createdAt,
  };
}

export class PrismaIdeaCardRepository implements IdeaCardRepository {
  constructor(private readonly client: PrismaClient) {}

  async findAll(): Promise<IdeaCard[]> {
    const rows = await this.client.ideaCard.findMany({ orderBy: [{ createdAt: "asc" }, { id: "asc" }] });
    return rows.map(toIdeaCard);
  }

  async findById(id: string): Promise<IdeaCard | null> {
    const row = await this.client.ideaCard.findUnique({ where: { id } });
    return row ? toIdeaCard(row) : null;
  }

  countInColumn(column: IdeaColumn): Promise<number> {
    return this.client.ideaCard.count({ where: { column } });
  }

  async create(fields: IdeaCardFields, column: IdeaColumn, position: number): Promise<IdeaCard> {
    const row = await this.client.ideaCard.create({ data: { ...fields, column, position } });
    return toIdeaCard(row);
  }

  async update(id: string, fields: IdeaCardFields): Promise<IdeaCard> {
    const row = await this.client.ideaCard.update({ where: { id }, data: fields });
    return toIdeaCard(row);
  }

  async move(id: string, column: IdeaColumn, position: number): Promise<IdeaCard> {
    const row = await this.client.ideaCard.update({ where: { id }, data: { column, position } });
    return toIdeaCard(row);
  }

  async delete(id: string): Promise<void> {
    await this.client.ideaCard.delete({ where: { id } });
  }
}
