"use server";

import type { ActionResult } from "@/actions/action-result";
import {
  favoritePromptSchema,
  importPromptsSchema,
  noInputSchema,
  promptFieldsSchema,
  promptIdInputSchema,
  updatePromptSchema,
} from "@/actions/prompt-schemas";
import { runAction } from "@/actions/run-action";
import { promptRepository } from "@/lib/repositories";
import {
  createPrompt,
  deletePrompt,
  importPrompts,
  registerPromptUse,
  restoreDefaultPrompts,
  setPromptFavorite,
  updatePrompt,
} from "@/use-cases/prompts";

const PROMPTS_PATH = "/prompts";

export async function createPromptAction(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: promptFieldsSchema,
    input,
    revalidate: PROMPTS_PATH,
    handler: async (data) => {
      await createPrompt(promptRepository, data);
      return null;
    },
  });
}

export async function updatePromptAction(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: updatePromptSchema,
    input,
    revalidate: PROMPTS_PATH,
    handler: async (data) => {
      await updatePrompt(promptRepository, data.promptId, data.fields);
      return null;
    },
  });
}

export async function deletePromptAction(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: promptIdInputSchema,
    input,
    revalidate: PROMPTS_PATH,
    handler: async (data) => {
      await deletePrompt(promptRepository, data.promptId);
      return null;
    },
  });
}

export async function favoritePromptAction(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: favoritePromptSchema,
    input,
    revalidate: PROMPTS_PATH,
    handler: async (data) => {
      await setPromptFavorite(promptRepository, data.promptId, data.favorite);
      return null;
    },
  });
}

export async function registerPromptUseAction(input: unknown): Promise<ActionResult<{ uses: number }>> {
  return runAction({
    schema: promptIdInputSchema,
    input,
    revalidate: PROMPTS_PATH,
    handler: async (data) => ({ uses: await registerPromptUse(promptRepository, data.promptId) }),
  });
}

export async function importPromptsAction(input: unknown): Promise<ActionResult<{ imported: number }>> {
  return runAction({
    schema: importPromptsSchema,
    input,
    revalidate: PROMPTS_PATH,
    handler: async (data) => ({ imported: await importPrompts(promptRepository, data.items) }),
  });
}

export async function restoreDefaultPromptsAction(input: unknown): Promise<ActionResult<{ added: string[] }>> {
  return runAction({
    schema: noInputSchema,
    input,
    revalidate: PROMPTS_PATH,
    handler: async () => ({ added: await restoreDefaultPrompts(promptRepository) }),
  });
}
