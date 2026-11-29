"use server";

import type { ActionResult } from "@/actions/action-result";
import { createIdeaSchema, deleteIdeaSchema, moveIdeaSchema, updateIdeaSchema } from "@/actions/idea-schemas";
import { runAction } from "@/actions/run-action";
import { ideaCardRepository } from "@/lib/repositories";
import { createIdea, deleteIdea, moveIdea, updateIdea } from "@/use-cases/ideas";

const KANBAN_PATH = "/kanban";

export async function createIdeaCard(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: createIdeaSchema,
    input,
    revalidate: KANBAN_PATH,
    handler: async (data) => {
      await createIdea(ideaCardRepository, data.fields, data.column);
      return null;
    },
  });
}

export async function updateIdeaCard(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: updateIdeaSchema,
    input,
    revalidate: KANBAN_PATH,
    handler: async (data) => {
      await updateIdea(ideaCardRepository, data.ideaId, data.fields);
      return null;
    },
  });
}

export async function moveIdeaCard(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: moveIdeaSchema,
    input,
    revalidate: KANBAN_PATH,
    handler: async (data) => {
      await moveIdea(ideaCardRepository, data.ideaId, data.toColumn);
      return null;
    },
  });
}

export async function deleteIdeaCard(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: deleteIdeaSchema,
    input,
    revalidate: KANBAN_PATH,
    handler: async (data) => {
      await deleteIdea(ideaCardRepository, data.ideaId);
      return null;
    },
  });
}
