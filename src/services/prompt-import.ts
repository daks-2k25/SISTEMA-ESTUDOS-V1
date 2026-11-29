import {
  PROMPT_CONTENT_MAX_LENGTH,
  PROMPT_FILE_MAX_BYTES,
  PROMPT_IMPORT_MAX_FILES,
  PROMPT_TITLE_MAX_LENGTH,
} from "@/domain/prompt";

export interface PromptFileInput {
  name: string;
  size: number;
  text: string;
}

export interface ImportablePrompt {
  fileName: string;
  title: string;
  content: string;
}

export interface PromptFileError {
  fileName: string;
  message: string;
}

export interface PromptFileImportPlan {
  ready: ImportablePrompt[];
  errors: PromptFileError[];
}

const ACCEPTED_EXTENSION = /\.(md|txt)$/i;
const MAX_KILOBYTES = PROMPT_FILE_MAX_BYTES / 1024;

export function titleFromFileName(fileName: string): string {
  return fileName.replace(ACCEPTED_EXTENSION, "").trim().slice(0, PROMPT_TITLE_MAX_LENGTH).trim();
}

function problemWith(file: PromptFileInput): string | null {
  if (!ACCEPTED_EXTENSION.test(file.name)) return "Só são aceitos arquivos .md ou .txt.";
  if (file.size > PROMPT_FILE_MAX_BYTES) return "O arquivo passa de " + MAX_KILOBYTES + " KB.";
  if (file.text.trim() === "") return "O arquivo está vazio.";
  if (file.text.length > PROMPT_CONTENT_MAX_LENGTH) {
    return "O conteúdo passa de " + PROMPT_CONTENT_MAX_LENGTH.toLocaleString("pt-BR") + " caracteres.";
  }
  if (titleFromFileName(file.name) === "") return "O nome do arquivo não gera um título.";
  return null;
}

export function planPromptFileImport(files: PromptFileInput[]): PromptFileImportPlan {
  const plan: PromptFileImportPlan = { ready: [], errors: [] };
  if (files.length > PROMPT_IMPORT_MAX_FILES) {
    return { ready: [], errors: [{ fileName: "", message: "Escolha no máximo " + PROMPT_IMPORT_MAX_FILES + " arquivos de uma vez." }] };
  }
  for (const file of files) {
    const problem = problemWith(file);
    if (problem) plan.errors.push({ fileName: file.name, message: problem });
    else plan.ready.push({ fileName: file.name, title: titleFromFileName(file.name), content: file.text });
  }
  return plan;
}
