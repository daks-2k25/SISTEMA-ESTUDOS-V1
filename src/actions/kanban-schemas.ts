import { z } from "zod";
import { CARD_TITLE_MAX_LENGTH, KANBAN_COLUMN_IDS, NOTE_CARD_DETAIL_MAX_LENGTH } from "@/domain/kanban";

export const kanbanColumnSchema = z.enum(KANBAN_COLUMN_IDS);

export const noteCardSchema = z.object({
  studyDayId: z.string().min(1),
  title: z
    .string()
    .trim()
    .min(1, "O título é obrigatório")
    .max(CARD_TITLE_MAX_LENGTH, "O título pode ter até " + CARD_TITLE_MAX_LENGTH + " caracteres"),
  detail: z
    .string()
    .trim()
    .max(NOTE_CARD_DETAIL_MAX_LENGTH, "O detalhe pode ter até " + NOTE_CARD_DETAIL_MAX_LENGTH + " caracteres")
    .nullable()
    .transform((value) => (value ? value : null)),
  column: kanbanColumnSchema,
});

export const moveToColumnSchema = z.object({
  cardId: z.string().min(1),
  toColumn: kanbanColumnSchema,
});
