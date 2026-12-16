import type { KanbanColumn } from "@/domain/kanban";
import type { KanbanColumnRepository } from "@/repositories/kanban-column-repository";

export class InMemoryKanbanColumnRepository implements KanbanColumnRepository {
  private columns: KanbanColumn[];
  private sequence = 0;

  constructor(initialColumns: KanbanColumn[] = []) {
    this.columns = initialColumns.map((column) => ({ ...column }));
  }

  async findAll(): Promise<KanbanColumn[]> {
    return this.columns.map((column) => ({ ...column })).sort((first, second) => first.position - second.position);
  }

  async create(label: string, position: number): Promise<KanbanColumn> {
    this.sequence += 1;
    const column = { id: "aba-nova-" + this.sequence, label, position };
    this.columns.push(column);
    return { ...column };
  }

  async rename(id: string, label: string): Promise<void> {
    this.columns = this.columns.map((column) => (column.id === id ? { ...column, label } : column));
  }

  async delete(id: string): Promise<void> {
    this.columns = this.columns.filter((column) => column.id !== id);
  }
}
