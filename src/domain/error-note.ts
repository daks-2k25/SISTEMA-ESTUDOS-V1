export const ERROR_CATEGORIES = [
  { id: "SINTAXE", label: "Sintaxe" },
  { id: "LOGICA", label: "Lógica" },
  { id: "CONCEITO", label: "Conceito" },
  { id: "ESCOPO", label: "Escopo" },
  { id: "OUTRO", label: "Outro" },
] as const;

export type ErrorCategory = (typeof ERROR_CATEGORIES)[number]["id"];

export const ERROR_CATEGORY_IDS = ERROR_CATEGORIES.map((category) => category.id) as [ErrorCategory, ...ErrorCategory[]];

export const ERROR_TITLE_MAX_LENGTH = 160;
export const ERROR_DESCRIPTION_MAX_LENGTH = 2000;
export const ERROR_CODE_MAX_LENGTH = 4000;
export const FREQUENT_ERRORS_LIMIT = 5;

export interface ErrorNoteFields {
  title: string;
  description: string;
  category: ErrorCategory;
  codeWrong: string | null;
  codeRight: string | null;
}

export interface NewErrorNote extends ErrorNoteFields {
  studyDayId: string | null;
  courseLesson: number | null;
}

export interface ErrorNote extends NewErrorNote {
  id: string;
  dayNumber: number | null;
  timesRepeated: number;
  flashcardId: string | null;
  createdAt: Date;
}

export interface ErrorNoteFilter {
  category: ErrorCategory | null;
  search: string;
}

export function isErrorCategory(value: string): value is ErrorCategory {
  return (ERROR_CATEGORY_IDS as readonly string[]).includes(value);
}

export function errorCategoryLabel(category: ErrorCategory): string {
  return ERROR_CATEGORIES.find((item) => item.id === category)?.label ?? category;
}
