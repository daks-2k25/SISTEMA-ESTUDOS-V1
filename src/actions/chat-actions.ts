"use server";

import { cookies } from "next/headers";
import type { ActionResult } from "@/actions/action-result";
import {
  assistantFieldsSchema,
  assistantIdInputSchema,
  noInputSchema,
  renameThreadSchema,
  replyFlashcardSchema,
  replyToKanbanSchema,
  resolveProposalSchema,
  threadIdInputSchema,
  updateAssistantSchema,
} from "@/actions/chat-schemas";
import { runAction } from "@/actions/run-action";
import type { ChatAssistant, ChatThread } from "@/domain/chat";
import { NotFoundError } from "@/domain/errors";
import { LAST_ASSISTANT_COOKIE } from "@/lib/chat-assistant-memory";
import { createChatProvider } from "@/lib/chat-provider";
import {
  chatAssistantRepository,
  chatThreadRepository,
  errorNoteRepository,
  flashcardRepository,
  kanbanCardRepository,
  studyDayRepository,
} from "@/lib/repositories";
import {
  createChatAssistant,
  deleteChatAssistant,
  duplicateChatAssistant,
  listChatAssistants,
  restoreDefaultChatAssistants,
  updateChatAssistant,
} from "@/use-cases/chat-assistants";
import { addReplyToKanban, saveReplyFlashcard } from "@/use-cases/chat-reply-actions";
import {
  deleteChatThread,
  getChatThread,
  listChatThreads,
  renameChatThread,
  type ThreadWithMessages,
} from "@/use-cases/chat-threads";
import { resolveChatProposal } from "@/use-cases/resolve-chat-proposal";

const CHAT_PATH = "/chat";

export interface ChatPanelData {
  assistants: ChatAssistant[];
  threads: ChatThread[];
  isAvailable: boolean;
  rememberedAssistantId: string | null;
}

export async function loadChatPanelAction(input: unknown): Promise<ActionResult<ChatPanelData>> {
  return runAction({
    schema: noInputSchema,
    input,
    shouldRevalidate: false,
    handler: async () => {
      const [assistants, threads, cookieStore] = await Promise.all([
        listChatAssistants(chatAssistantRepository),
        listChatThreads(chatThreadRepository),
        cookies(),
      ]);
      return {
        assistants,
        threads,
        isAvailable: createChatProvider().isConfigured(),
        rememberedAssistantId: cookieStore.get(LAST_ASSISTANT_COOKIE)?.value ?? null,
      };
    },
  });
}

export async function loadThreadAction(input: unknown): Promise<ActionResult<ThreadWithMessages>> {
  return runAction({
    schema: threadIdInputSchema,
    input,
    shouldRevalidate: false,
    handler: async (data) => {
      const loaded = await getChatThread(chatThreadRepository, data.threadId);
      if (!loaded) throw new NotFoundError("Conversa");
      return loaded;
    },
  });
}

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

export async function resolveProposalAction(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: resolveProposalSchema,
    input,
    handler: async (data) => {
      await resolveChatProposal(
        {
          threads: chatThreadRepository,
          studyDays: studyDayRepository,
          flashcards: flashcardRepository,
          kanbanCards: kanbanCardRepository,
          errorNotes: errorNoteRepository,
        },
        data,
        new Date(),
      );
      return null;
    },
  });
}
