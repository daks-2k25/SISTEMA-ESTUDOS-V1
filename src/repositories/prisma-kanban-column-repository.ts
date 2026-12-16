import type { PrismaClient } from "@prisma/client";
import type { KanbanColumn } from "@/domain/kanban";
import type { KanbanColumnRepository } from "@/repositories/kanban-column-repository";

export class PrismaKanbanColumnRepository implements KanbanColumnRepository {
  constructor(private readonly client: PrismaClient) {}

  findAll(): Promise<KanbanColumn[]> {
    return this.client.kanbanColumn.findMany({ orderBy: { position: "asc" } });
  }

  create(label: string, position: number): Promise<KanbanColumn> {
    return this.client.kanbanColumn.create({ data: { label, position } });
  }

  async rename(id: string, label: string): Promise<void> {
    await this.client.kanbanColumn.update({ where: { id }, data: { label } });
  }

  async delete(id: string): Promise<void> {
    await this.client.kanbanColumn.delete({ where: { id } });
  }
}
