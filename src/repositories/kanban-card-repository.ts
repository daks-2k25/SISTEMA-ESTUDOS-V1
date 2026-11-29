import type { KanbanCard, KanbanCardFields, KanbanCardLink, KanbanColumnId } from "@/domain/kanban";

export interface KanbanCardRepository {
  findAll(): Promise<KanbanCard[]>;
  findById(id: string): Promise<KanbanCard | null>;
  findByStudyDayId(studyDayId: string): Promise<KanbanCard[]>;
  countInColumn(column: KanbanColumnId): Promise<number>;
  create(
    fields: KanbanCardFields,
    column: KanbanColumnId,
    position: number,
    link?: KanbanCardLink,
  ): Promise<KanbanCard>;
  update(id: string, fields: KanbanCardFields): Promise<KanbanCard>;
  delete(id: string): Promise<void>;
  placeInColumn(column: KanbanColumnId, orderedIds: string[]): Promise<void>;
}
