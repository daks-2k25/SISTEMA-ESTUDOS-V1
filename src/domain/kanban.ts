export const KANBAN_COLUMNS = [
  { id: "PARA_ESTUDAR", label: "Para estudar" },
  { id: "ESTUDANDO", label: "Estudando" },
  { id: "PESQUISADO", label: "Pesquisado" },
  { id: "FEITO", label: "Feito" },
] as const;

export type FixedKanbanColumnId = (typeof KANBAN_COLUMNS)[number]["id"];

export type KanbanColumnId = string;

export const KANBAN_COLUMN_IDS = KANBAN_COLUMNS.map((column) => column.id) as [FixedKanbanColumnId, ...FixedKanbanColumnId[]];

export interface KanbanColumnOption {
  id: KanbanColumnId;
  label: string;
}

export interface KanbanColumn extends KanbanColumnOption {
  position: number;
}

export const FALLBACK_COLUMN_ID = "PARA_ESTUDAR";

export const COLUMN_LABEL_MAX_LENGTH = 40;

export const MAX_CUSTOM_COLUMNS = 12;

export function mergeColumns(custom: readonly KanbanColumn[]): KanbanColumnOption[] {
  const done = KANBAN_COLUMNS.filter((column) => column.id === "FEITO");
  const before = KANBAN_COLUMNS.filter((column) => column.id !== "FEITO");
  return [...before, ...custom.map(({ id, label }) => ({ id, label })), ...done];
}

export const IN_PROGRESS_LIMIT = 3;

export const CARD_TITLE_MAX_LENGTH = 120;

export const NOTE_CARD_DETAIL_MAX_LENGTH = 500;

export const LABEL_COLORS = ["laranja", "amarelo", "lilas", "verde", "azul", "rosa"] as const;

export type LabelColor = (typeof LABEL_COLORS)[number];

export interface KanbanCardFields {
  title: string;
  description: string | null;
  referenceUrl: string | null;
  sectionKey: string | null;
  label: string | null;
  labelColor: LabelColor | null;
}

export interface KanbanCardLink {
  studyDayId: string;
  sourceLesson: number | null;
}

export interface KanbanCardOrigin extends KanbanCardLink {
  dayNumber: number;
}

export interface KanbanCard extends KanbanCardFields {
  id: string;
  column: KanbanColumnId;
  position: number;
  origin: KanbanCardOrigin | null;
}

export type KanbanBoard = Record<KanbanColumnId, KanbanCard[]>;

export function isFixedColumnId(value: string): value is FixedKanbanColumnId {
  return (KANBAN_COLUMN_IDS as readonly string[]).includes(value);
}

export function columnLabelOf(column: KanbanColumnId, columns: readonly KanbanColumnOption[] = KANBAN_COLUMNS): string {
  return columns.find((item) => item.id === column)?.label ?? column;
}

export function hasTooManyInProgress(column: KanbanColumnId, cardCount: number): boolean {
  return column === "ESTUDANDO" && cardCount > IN_PROGRESS_LIMIT;
}

export function isLabelColor(value: string): value is LabelColor {
  return (LABEL_COLORS as readonly string[]).includes(value);
}
