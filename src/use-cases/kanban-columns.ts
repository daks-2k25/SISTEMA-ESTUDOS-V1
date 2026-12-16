import { InvalidInputError, NotFoundError } from "@/domain/errors";
import {
  FALLBACK_COLUMN_ID,
  KANBAN_COLUMNS,
  MAX_CUSTOM_COLUMNS,
  isFixedColumnId,
  mergeColumns,
  type KanbanColumnId,
  type KanbanColumnOption,
} from "@/domain/kanban";
import type { KanbanCardRepository } from "@/repositories/kanban-card-repository";
import type { KanbanColumnRepository } from "@/repositories/kanban-column-repository";
import { getKanbanBoard } from "@/use-cases/kanban";

export async function listKanbanColumns(columns: KanbanColumnRepository): Promise<KanbanColumnOption[]> {
  return mergeColumns(await columns.findAll());
}

export async function requireKanbanColumn(columns: KanbanColumnRepository, id: KanbanColumnId): Promise<void> {
  if (isFixedColumnId(id)) return;
  if (!(await columns.findAll()).some((column) => column.id === id)) throw new NotFoundError("Coluna");
}

function normalized(label: string): string {
  return label.trim().toLocaleLowerCase("pt-BR");
}

function assertFreeLabel(taken: readonly KanbanColumnOption[], label: string): void {
  if (taken.some((column) => normalized(column.label) === normalized(label))) {
    throw new InvalidInputError("Já existe uma coluna com esse nome");
  }
}

export async function createKanbanColumn(columns: KanbanColumnRepository, label: string): Promise<void> {
  const custom = await columns.findAll();
  if (custom.length >= MAX_CUSTOM_COLUMNS) {
    throw new InvalidInputError("Você pode criar até " + MAX_CUSTOM_COLUMNS + " colunas. Exclua uma para criar outra.");
  }
  assertFreeLabel([...KANBAN_COLUMNS, ...custom], label);
  await columns.create(label.trim(), (custom.at(-1)?.position ?? -1) + 1);
}

export async function renameKanbanColumn(columns: KanbanColumnRepository, id: string, label: string): Promise<void> {
  const custom = await columns.findAll();
  if (!custom.some((column) => column.id === id)) throw new NotFoundError("Coluna");
  assertFreeLabel([...KANBAN_COLUMNS, ...custom.filter((column) => column.id !== id)], label);
  await columns.rename(id, label.trim());
}

export async function deleteKanbanColumn(
  repositories: { columns: KanbanColumnRepository; cards: KanbanCardRepository },
  id: string,
): Promise<void> {
  if (!(await repositories.columns.findAll()).some((column) => column.id === id)) throw new NotFoundError("Coluna");
  const board = await getKanbanBoard(repositories.cards);
  const orphans = board[id] ?? [];
  if (orphans.length > 0) {
    await repositories.cards.placeInColumn(
      FALLBACK_COLUMN_ID,
      [...board[FALLBACK_COLUMN_ID], ...orphans].map((card) => card.id),
    );
  }
  await repositories.columns.delete(id);
}
