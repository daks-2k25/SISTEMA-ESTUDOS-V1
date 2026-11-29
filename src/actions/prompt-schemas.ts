import { z } from "zod";
import {
  PROMPT_CATEGORY_IDS,
  PROMPT_CONTENT_MAX_LENGTH,
  PROMPT_DESCRIPTION_MAX_LENGTH,
  PROMPT_IMPORT_MAX_FILES,
  PROMPT_TITLE_MAX_LENGTH,
} from "@/domain/prompt";

const contentLimit = PROMPT_CONTENT_MAX_LENGTH.toLocaleString("pt-BR");

const titleSchema = z
  .string({ error: "O título precisa ser um texto" })
  .trim()
  .min(1, "O título é obrigatório")
  .max(PROMPT_TITLE_MAX_LENGTH, "O título pode ter até " + PROMPT_TITLE_MAX_LENGTH + " caracteres");

const contentSchema = z
  .string({ error: "O conteúdo precisa ser um texto" })
  .refine((value) => value.trim() !== "", "O conteúdo é obrigatório")
  .refine((value) => value.length <= PROMPT_CONTENT_MAX_LENGTH, "O conteúdo pode ter até " + contentLimit + " caracteres");

export const promptFieldsSchema = z.object({
  title: titleSchema,
  description: z
    .string({ error: "A descrição precisa ser um texto" })
    .trim()
    .max(PROMPT_DESCRIPTION_MAX_LENGTH, "A descrição pode ter até " + PROMPT_DESCRIPTION_MAX_LENGTH + " caracteres")
    .nullable()
    .transform((value) => (value ? value : null)),
  content: contentSchema,
  category: z.enum(PROMPT_CATEGORY_IDS, { error: "Escolha uma categoria" }),
});

const promptIdSchema = z.string().min(1, "Prompt inválido");

export const promptIdInputSchema = z.object({ promptId: promptIdSchema });
export const updatePromptSchema = z.object({ promptId: promptIdSchema, fields: promptFieldsSchema });
export const favoritePromptSchema = z.object({ promptId: promptIdSchema, favorite: z.boolean() });

export const noInputSchema = z.object({});

export const importPromptsSchema = z.object({
  items: z
    .array(z.object({ title: titleSchema, content: contentSchema }))
    .min(1, "Nenhum arquivo válido para importar")
    .max(PROMPT_IMPORT_MAX_FILES, "Importe no máximo " + PROMPT_IMPORT_MAX_FILES + " arquivos de uma vez"),
});
