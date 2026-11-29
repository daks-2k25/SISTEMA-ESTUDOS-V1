import { z } from "zod";
import {
  ERROR_CATEGORY_IDS,
  ERROR_CODE_MAX_LENGTH,
  ERROR_DESCRIPTION_MAX_LENGTH,
  ERROR_TITLE_MAX_LENGTH,
} from "@/domain/error-note";

const optionalCode = z
  .string()
  .max(ERROR_CODE_MAX_LENGTH, "O código pode ter até " + ERROR_CODE_MAX_LENGTH + " caracteres")
  .nullable()
  .transform((value) => (value && value.trim() !== "" ? value : null));

export const registerErrorSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "O título é obrigatório")
    .max(ERROR_TITLE_MAX_LENGTH, "O título pode ter até " + ERROR_TITLE_MAX_LENGTH + " caracteres"),
  description: z
    .string()
    .trim()
    .min(1, "Explique o erro e a correção")
    .max(ERROR_DESCRIPTION_MAX_LENGTH, "A explicação pode ter até " + ERROR_DESCRIPTION_MAX_LENGTH + " caracteres"),
  category: z.enum(ERROR_CATEGORY_IDS, { error: "Escolha uma categoria" }),
  codeWrong: optionalCode,
  codeRight: optionalCode,
  studyDayId: z.string().min(1).nullable(),
  courseLesson: z
    .number({ error: "A aula precisa ser um número" })
    .int("A aula precisa ser um número inteiro")
    .positive("A aula precisa ser maior que zero")
    .nullable(),
});

export const errorNoteIdSchema = z.object({ errorNoteId: z.string().min(1) });

const SEARCH_MAX_LENGTH = 100;

export const errorFilterSchema = z.object({
  category: z.enum(ERROR_CATEGORY_IDS).nullable().catch(null),
  search: z.string().trim().max(SEARCH_MAX_LENGTH).catch(""),
});
