import type { KanbanCard, KanbanCardFields, KanbanColumnId } from "@/domain/kanban";

export interface KanbanCardRepository {
  findAll(): Promise<KanbanCard[]>;
  findById(id: string): Promise<KanbanCard | null>;
  countInColumn(column: KanbanColumnId): Promise<number>;
  create(fields: KanbanCardFields, column: KanbanColumnId, position: number): Promise<KanbanCard>;
  update(id: string, fields: KanbanCardFields): Promise<KanbanCard>;
  delete(id: string): Promise<void>;
  placeInColumn(column: KanbanColumnId, orderedIds: string[]): Promise<void>;
}
