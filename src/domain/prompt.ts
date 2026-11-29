export const PROMPT_CATEGORIES = [
  { id: "CURSO", label: "Curso" },
  { id: "TIRA_DUVIDAS", label: "Tira-dúvidas" },
  { id: "REVISAO", label: "Revisão" },
  { id: "CODIGO", label: "Código" },
  { id: "OUTROS", label: "Outros" },
] as const;

export type PromptCategory = (typeof PROMPT_CATEGORIES)[number]["id"];

export const PROMPT_CATEGORY_IDS = PROMPT_CATEGORIES.map((category) => category.id) as [PromptCategory, ...PromptCategory[]];

export const DEFAULT_PROMPT_CATEGORY: PromptCategory = "OUTROS";
export const PROMPT_TITLE_MAX_LENGTH = 120;
export const PROMPT_DESCRIPTION_MAX_LENGTH = 300;
export const PROMPT_CONTENT_MAX_LENGTH = 20_000;
export const PROMPT_FILE_MAX_BYTES = 100 * 1024;
export const PROMPT_IMPORT_MAX_FILES = 50;

export interface PromptFields {
  title: string;
  description: string | null;
  content: string;
  category: PromptCategory;
}

export interface NewPrompt extends PromptFields {
  favorite: boolean;
}

export interface Prompt extends NewPrompt {
  id: string;
  uses: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface PromptFilter {
  search: string;
  category: PromptCategory | null;
  favoritesOnly: boolean;
}

export function promptCategoryLabel(category: PromptCategory): string {
  return PROMPT_CATEGORIES.find((item) => item.id === category)?.label ?? category;
}
