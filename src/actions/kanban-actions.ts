"use server";

import { z } from "zod";
import type { ActionResult } from "@/actions/action-result";
import {
  createColumnSchema,
  deleteColumnSchema,
  kanbanColumnSchema,
  moveToColumnSchema,
  noteCardSchema,
  renameColumnSchema,
} from "@/actions/kanban-schemas";
import { runAction } from "@/actions/run-action";
import { LABEL_COLORS } from "@/domain/kanban";
import { kanbanCardRepository, kanbanColumnRepository, studyDayRepository } from "@/lib/repositories";
import {
  createKanbanColumn,
  deleteKanbanColumn,
  renameKanbanColumn,
  requireKanbanColumn,
} from "@/use-cases/kanban-columns";
import { optionalHttpUrlSchema } from "@/lib/validation";
import { SECTION_KEYS } from "@/services/roadmap-progress";
import {
  createKanbanCard,
  createKanbanCardFromNote,
  deleteKanbanCard,
  moveKanbanCard,
  moveKanbanCardToColumn,
  updateKanbanCard,
} from "@/use-cases/kanban";

function optionalText(maxLength: number) {
  return z
    .string()
    .trim()
    .max(maxLength)
    .nullable()
    .transform((value) => (value ? value : null));
}

const fieldsSchema = z.object({
  title: z.string().trim().min(1, "O título é obrigatório").max(120),
  description: optionalText(4000),
  referenceUrl: optionalHttpUrlSchema,
  sectionKey: z.enum(SECTION_KEYS as [string, ...string[]]).nullable(),
  label: optionalText(30),
  labelColor: z.enum(LABEL_COLORS).nullable(),
});

const cardIdSchema = z.string().min(1);

const createSchema = z.object({ column: kanbanColumnSchema, fields: fieldsSchema });
const updateSchema = z.object({ cardId: cardIdSchema, fields: fieldsSchema });
const deleteSchema = z.object({ cardId: cardIdSchema });
const moveSchema = z.object({
  cardId: cardIdSchema,
  toColumn: kanbanColumnSchema,
  orderedIds: z.array(cardIdSchema).min(1).max(500),
});

const KANBAN_PATH = "/kanban";

export async function createCard(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: createSchema,
    input,
    revalidate: KANBAN_PATH,
    handler: async (data) => {
      await requireKanbanColumn(kanbanColumnRepository, data.column);
      await createKanbanCard(kanbanCardRepository, data.fields, data.column);
      return null;
    },
  });
}

export async function updateCard(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: updateSchema,
    input,
    revalidate: KANBAN_PATH,
    handler: async (data) => {
      await updateKanbanCard(kanbanCardRepository, data.cardId, data.fields);
      return null;
    },
  });
}

export async function deleteCard(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: deleteSchema,
    input,
    revalidate: KANBAN_PATH,
    handler: async (data) => {
      await deleteKanbanCard(kanbanCardRepository, data.cardId);
      return null;
    },
  });
}

export async function moveCard(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: moveSchema,
    input,
    revalidate: KANBAN_PATH,
    handler: async (data) => {
      await requireKanbanColumn(kanbanColumnRepository, data.toColumn);
      await moveKanbanCard(kanbanCardRepository, data);
      return null;
    },
  });
}

export async function createCardFromNote(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: noteCardSchema,
    input,
    handler: async (data) => {
      await createKanbanCardFromNote({ kanbanCards: kanbanCardRepository, studyDays: studyDayRepository }, data);
      return null;
    },
  });
}

export async function moveCardToColumn(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: moveToColumnSchema,
    input,
    handler: async (data) => {
      await requireKanbanColumn(kanbanColumnRepository, data.toColumn);
      await moveKanbanCardToColumn(kanbanCardRepository, data.cardId, data.toColumn);
      return null;
    },
  });
}

export async function createColumn(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: createColumnSchema,
    input,
    revalidate: KANBAN_PATH,
    handler: async (data) => {
      await createKanbanColumn(kanbanColumnRepository, data.label);
      return null;
    },
  });
}

export async function renameColumn(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: renameColumnSchema,
    input,
    revalidate: KANBAN_PATH,
    handler: async (data) => {
      await renameKanbanColumn(kanbanColumnRepository, data.columnId, data.label);
      return null;
    },
  });
}

export async function deleteColumn(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: deleteColumnSchema,
    input,
    revalidate: KANBAN_PATH,
    handler: async (data) => {
      await deleteKanbanColumn({ columns: kanbanColumnRepository, cards: kanbanCardRepository }, data.columnId);
      return null;
    },
  });
}
