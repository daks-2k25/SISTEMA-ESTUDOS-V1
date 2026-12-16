import { z } from "zod";
import { CARD_TITLE_MAX_LENGTH, COLUMN_LABEL_MAX_LENGTH, KANBAN_COLUMN_IDS, NOTE_CARD_DETAIL_MAX_LENGTH } from "@/domain/kanban";

export const kanbanColumnSchema = z.string().min(1);

const columnLabelSchema = z
  .string()
  .trim()
  .min(1, "Dê um nome para a coluna")
  .max(COLUMN_LABEL_MAX_LENGTH, "O nome pode ter até " + COLUMN_LABEL_MAX_LENGTH + " caracteres");

export const createColumnSchema = z.object({ label: columnLabelSchema });
export const renameColumnSchema = z.object({ columnId: z.string().min(1), label: columnLabelSchema });
export const deleteColumnSchema = z.object({ columnId: z.string().min(1) });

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
  column: z.enum(KANBAN_COLUMN_IDS),
});

export const moveToColumnSchema = z.object({
  cardId: z.string().min(1),
  toColumn: kanbanColumnSchema,
});
