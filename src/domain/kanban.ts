export const KANBAN_COLUMNS = [
  { id: "PARA_ESTUDAR", label: "Para estudar" },
  { id: "ESTUDANDO", label: "Estudando" },
  { id: "PESQUISADO", label: "Pesquisado" },
  { id: "FEITO", label: "Feito" },
] as const;

export type KanbanColumnId = (typeof KANBAN_COLUMNS)[number]["id"];

export const KANBAN_COLUMN_IDS = KANBAN_COLUMNS.map((column) => column.id) as [KanbanColumnId, ...KanbanColumnId[]];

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

export function isKanbanColumnId(value: string): value is KanbanColumnId {
  return (KANBAN_COLUMN_IDS as readonly string[]).includes(value);
}

export function columnLabelOf(column: KanbanColumnId): string {
  return KANBAN_COLUMNS.find((item) => item.id === column)?.label ?? column;
}

export function hasTooManyInProgress(column: KanbanColumnId, cardCount: number): boolean {
  return column === "ESTUDANDO" && cardCount > IN_PROGRESS_LIMIT;
}

export function isLabelColor(value: string): value is LabelColor {
  return (LABEL_COLORS as readonly string[]).includes(value);
}
