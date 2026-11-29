export const IDEA_COLUMNS = [
  { id: "IDEIAS", label: "Ideias" },
  { id: "AVALIANDO", label: "Avaliando" },
  { id: "VOU_FAZER", label: "Vou fazer" },
  { id: "FEITO", label: "Feito" },
] as const;

export const IDEA_CATEGORIES = [
  { id: "AUTOMACAO", label: "Automação" },
  { id: "MELHORIA", label: "Melhoria" },
  { id: "NOVO_RECURSO", label: "Novo recurso" },
  { id: "INTEGRACAO", label: "Integração" },
  { id: "OUTRO", label: "Outro" },
] as const;

export const IDEA_PRIORITIES = [
  { id: "ALTA", label: "Alta", rank: 3 },
  { id: "MEDIA", label: "Média", rank: 2 },
  { id: "BAIXA", label: "Baixa", rank: 1 },
] as const;

export type IdeaColumn = (typeof IDEA_COLUMNS)[number]["id"];
export type IdeaCategory = (typeof IDEA_CATEGORIES)[number]["id"];
export type IdeaPriority = (typeof IDEA_PRIORITIES)[number]["id"];

export const IDEA_COLUMN_IDS = IDEA_COLUMNS.map((column) => column.id) as [IdeaColumn, ...IdeaColumn[]];
export const IDEA_CATEGORY_IDS = IDEA_CATEGORIES.map((category) => category.id) as [IdeaCategory, ...IdeaCategory[]];
export const IDEA_PRIORITY_IDS = IDEA_PRIORITIES.map((priority) => priority.id) as [IdeaPriority, ...IdeaPriority[]];

export const DEFAULT_IDEA_PRIORITY: IdeaPriority = "MEDIA";
export const IDEA_TITLE_MAX_LENGTH = 120;
export const IDEA_DETAIL_MAX_LENGTH = 500;

export interface IdeaCardFields {
  title: string;
  detail: string | null;
  category: IdeaCategory;
  priority: IdeaPriority;
}

export interface IdeaCard extends IdeaCardFields {
  id: string;
  column: IdeaColumn;
  position: number;
  createdAt: Date;
}

export type IdeaBoard = Record<IdeaColumn, IdeaCard[]>;

export function ideaColumnLabel(column: IdeaColumn): string {
  return IDEA_COLUMNS.find((item) => item.id === column)?.label ?? column;
}

export function ideaCategoryLabel(category: IdeaCategory): string {
  return IDEA_CATEGORIES.find((item) => item.id === category)?.label ?? category;
}

export function ideaPriorityLabel(priority: IdeaPriority): string {
  return IDEA_PRIORITIES.find((item) => item.id === priority)?.label ?? priority;
}

export function ideaPriorityRank(priority: IdeaPriority): number {
  return IDEA_PRIORITIES.find((item) => item.id === priority)?.rank ?? 0;
}
