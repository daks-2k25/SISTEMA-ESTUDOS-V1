import { z } from "zod";
import {
  DEFAULT_IDEA_PRIORITY,
  IDEA_CATEGORY_IDS,
  IDEA_COLUMN_IDS,
  IDEA_DETAIL_MAX_LENGTH,
  IDEA_PRIORITY_IDS,
  IDEA_TITLE_MAX_LENGTH,
} from "@/domain/idea";

export const ideaColumnSchema = z.enum(IDEA_COLUMN_IDS, { error: "Coluna inválida" });

export const ideaFieldsSchema = z.object({
  title: z
    .string({ error: "O título precisa ser um texto" })
    .trim()
    .min(1, "O título é obrigatório")
    .max(IDEA_TITLE_MAX_LENGTH, "O título pode ter até " + IDEA_TITLE_MAX_LENGTH + " caracteres"),
  detail: z
    .string({ error: "O detalhe precisa ser um texto" })
    .trim()
    .max(IDEA_DETAIL_MAX_LENGTH, "O detalhe pode ter até " + IDEA_DETAIL_MAX_LENGTH + " caracteres")
    .nullable()
    .transform((value) => (value ? value : null)),
  category: z.enum(IDEA_CATEGORY_IDS, { error: "Escolha uma categoria" }),
  priority: z.enum(IDEA_PRIORITY_IDS, { error: "Escolha uma prioridade" }).default(DEFAULT_IDEA_PRIORITY),
});

const ideaIdSchema = z.string().min(1, "Ideia inválida");

export const createIdeaSchema = z.object({ column: ideaColumnSchema, fields: ideaFieldsSchema });
export const updateIdeaSchema = z.object({ ideaId: ideaIdSchema, fields: ideaFieldsSchema });
export const moveIdeaSchema = z.object({ ideaId: ideaIdSchema, toColumn: ideaColumnSchema });
export const deleteIdeaSchema = z.object({ ideaId: ideaIdSchema });
