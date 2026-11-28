import type { KanbanCard as KanbanCardRow, PrismaClient } from "@prisma/client";
import {
  isKanbanColumnId,
  isLabelColor,
  type KanbanCard,
  type KanbanCardFields,
  type KanbanColumnId,
} from "@/domain/kanban";
import type { KanbanCardRepository } from "@/repositories/kanban-card-repository";

function toKanbanCard(row: KanbanCardRow): KanbanCard {
  if (!isKanbanColumnId(row.column)) throw new Error("Coluna inválida no card: " + row.column);
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    referenceUrl: row.referenceUrl,
    sectionKey: row.sectionKey,
    label: row.label,
    labelColor: row.labelColor && isLabelColor(row.labelColor) ? row.labelColor : null,
    column: row.column,
    position: row.position,
  };
}

export class PrismaKanbanCardRepository implements KanbanCardRepository {
  constructor(private readonly client: PrismaClient) {}

  async findAll(): Promise<KanbanCard[]> {
    const rows = await this.client.kanbanCard.findMany({ orderBy: [{ column: "asc" }, { position: "asc" }] });
    return rows.map(toKanbanCard);
  }

  async findById(id: string): Promise<KanbanCard | null> {
    const row = await this.client.kanbanCard.findUnique({ where: { id } });
    return row ? toKanbanCard(row) : null;
  }

  countInColumn(column: KanbanColumnId): Promise<number> {
    return this.client.kanbanCard.count({ where: { column } });
  }

  async create(fields: KanbanCardFields, column: KanbanColumnId, position: number): Promise<KanbanCard> {
    const row = await this.client.kanbanCard.create({ data: { ...fields, column, position } });
    return toKanbanCard(row);
  }

  async update(id: string, fields: KanbanCardFields): Promise<KanbanCard> {
    const row = await this.client.kanbanCard.update({ where: { id }, data: fields });
    return toKanbanCard(row);
  }

  async delete(id: string): Promise<void> {
    await this.client.kanbanCard.delete({ where: { id } });
  }

  async placeInColumn(column: KanbanColumnId, orderedIds: string[]): Promise<void> {
    if (orderedIds.length === 0) return;
    const positions = orderedIds.map((_, position) => position);

    await this.client.$executeRaw`
      UPDATE "KanbanCard" AS card
      SET "column" = ${column}, "position" = placed.position, "updatedAt" = NOW()
      FROM unnest(${orderedIds}::text[], ${positions}::int[]) AS placed(id, position)
      WHERE card.id = placed.id
    `;
  }
}
