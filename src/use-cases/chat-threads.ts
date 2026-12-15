import type { ChatMessage, ChatThread } from "@/domain/chat";
import { NotFoundError } from "@/domain/errors";
import type { ChatThreadRepository } from "@/repositories/chat-repositories";

export interface ThreadWithMessages {
  thread: ChatThread;
  messages: ChatMessage[];
}

export async function listChatThreads(repository: ChatThreadRepository): Promise<ChatThread[]> {
  return repository.findAll();
}

export async function getChatThread(repository: ChatThreadRepository, id: string): Promise<ThreadWithMessages | null> {
  const thread = await repository.findById(id);
  if (!thread) return null;
  return { thread, messages: await repository.findMessages(id) };
}

async function requireThread(repository: ChatThreadRepository, id: string): Promise<void> {
  if (!(await repository.findById(id))) throw new NotFoundError("Conversa");
}

export async function renameChatThread(repository: ChatThreadRepository, id: string, title: string): Promise<void> {
  await requireThread(repository, id);
  await repository.rename(id, title);
}

export async function deleteChatThread(repository: ChatThreadRepository, id: string): Promise<void> {
  await requireThread(repository, id);
  await repository.delete(id);
}
