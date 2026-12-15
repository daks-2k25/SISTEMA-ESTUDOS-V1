"use server";

import type { ActionResult } from "@/actions/action-result";
import {
  assistantFieldsSchema,
  assistantIdInputSchema,
  noInputSchema,
  renameThreadSchema,
  replyFlashcardSchema,
  replyToKanbanSchema,
  threadIdInputSchema,
  updateAssistantSchema,
} from "@/actions/chat-schemas";
import { runAction } from "@/actions/run-action";
import {
  chatAssistantRepository,
  chatThreadRepository,
  flashcardRepository,
  kanbanCardRepository,
  studyDayRepository,
} from "@/lib/repositories";
import {
  createChatAssistant,
  deleteChatAssistant,
  duplicateChatAssistant,
  restoreDefaultChatAssistants,
  updateChatAssistant,
} from "@/use-cases/chat-assistants";
import { addReplyToKanban, saveReplyFlashcard } from "@/use-cases/chat-reply-actions";
import { deleteChatThread, renameChatThread } from "@/use-cases/chat-threads";

const CHAT_PATH = "/chat";

export async function createAssistantAction(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: assistantFieldsSchema,
    input,
    revalidate: CHAT_PATH,
    handler: async (data) => {
      await createChatAssistant(chatAssistantRepository, data);
      return null;
    },
  });
}

export async function updateAssistantAction(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: updateAssistantSchema,
    input,
    revalidate: CHAT_PATH,
    handler: async (data) => {
      await updateChatAssistant(chatAssistantRepository, data.assistantId, data.fields);
      return null;
    },
  });
}

export async function duplicateAssistantAction(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: assistantIdInputSchema,
    input,
    revalidate: CHAT_PATH,
    handler: async (data) => {
      await duplicateChatAssistant(chatAssistantRepository, data.assistantId);
      return null;
    },
  });
}

export async function deleteAssistantAction(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: assistantIdInputSchema,
    input,
    revalidate: CHAT_PATH,
    handler: async (data) => {
      await deleteChatAssistant(chatAssistantRepository, data.assistantId);
      return null;
    },
  });
}

export async function restoreDefaultAssistantsAction(input: unknown): Promise<ActionResult<{ added: string[] }>> {
  return runAction({
    schema: noInputSchema,
    input,
    revalidate: CHAT_PATH,
    handler: async () => ({ added: await restoreDefaultChatAssistants(chatAssistantRepository) }),
  });
}

export async function renameThreadAction(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: renameThreadSchema,
    input,
    revalidate: CHAT_PATH,
    handler: async (data) => {
      await renameChatThread(chatThreadRepository, data.threadId, data.title);
      return null;
    },
  });
}

export async function deleteThreadAction(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: threadIdInputSchema,
    input,
    revalidate: CHAT_PATH,
    handler: async (data) => {
      await deleteChatThread(chatThreadRepository, data.threadId);
      return null;
    },
  });
}

export async function addReplyToKanbanAction(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: replyToKanbanSchema,
    input,
    revalidate: "/kanban",
    handler: async (data) => {
      await addReplyToKanban(kanbanCardRepository, data);
      return null;
    },
  });
}

export async function saveReplyFlashcardAction(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: replyFlashcardSchema,
    input,
    handler: async (data) => {
      await saveReplyFlashcard({ studyDays: studyDayRepository, flashcards: flashcardRepository }, data, new Date());
      return null;
    },
  });
}
