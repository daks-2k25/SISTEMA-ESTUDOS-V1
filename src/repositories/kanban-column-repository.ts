import type { KanbanColumn } from "@/domain/kanban";

export interface KanbanColumnRepository {
  findAll(): Promise<KanbanColumn[]>;
  create(label: string, position: number): Promise<KanbanColumn>;
  rename(id: string, label: string): Promise<void>;
  delete(id: string): Promise<void>;
}
