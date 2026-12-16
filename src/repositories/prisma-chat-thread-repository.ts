import type { ChatMessage as MessageRow, ChatThread as ThreadRow, PrismaClient } from "@prisma/client";
import type { ChatMessage, ChatRole, ChatThread } from "@/domain/chat";
import type { ChatThreadRepository, NewChatThread } from "@/repositories/chat-repositories";

function toThread(row: ThreadRow): ChatThread {
  return {
    id: row.id,
    title: row.title,
    assistantId: row.assistantId,
    assistantName: row.assistantName,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function toMessage(row: MessageRow): ChatMessage {
  return { id: row.id, threadId: row.threadId, role: row.role, content: row.content, createdAt: row.createdAt };
}

export class PrismaChatThreadRepository implements ChatThreadRepository {
  constructor(private readonly client: PrismaClient) {}

  async findAll(): Promise<ChatThread[]> {
    const rows = await this.client.chatThread.findMany({ orderBy: { updatedAt: "desc" } });
    return rows.map(toThread);
  }

  async findById(id: string): Promise<ChatThread | null> {
    const row = await this.client.chatThread.findUnique({ where: { id } });
    return row ? toThread(row) : null;
  }

  async create(data: NewChatThread): Promise<ChatThread> {
    return toThread(await this.client.chatThread.create({ data }));
  }

  async rename(id: string, title: string): Promise<ChatThread> {
    return toThread(await this.client.chatThread.update({ where: { id }, data: { title } }));
  }

  async touch(id: string, now: Date): Promise<void> {
    await this.client.chatThread.update({ where: { id }, data: { updatedAt: now } });
  }

  async delete(id: string): Promise<void> {
    await this.client.chatThread.delete({ where: { id } });
  }

  async findMessages(threadId: string): Promise<ChatMessage[]> {
    const rows = await this.client.chatMessage.findMany({ where: { threadId }, orderBy: { createdAt: "asc" } });
    return rows.map(toMessage);
  }

  async findRecentMessages(threadId: string, limit: number): Promise<ChatMessage[]> {
    const rows = await this.client.chatMessage.findMany({
      where: { threadId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return rows.reverse().map(toMessage);
  }

  async replaceMessageContent(id: string, expected: string, next: string): Promise<boolean> {
    const result = await this.client.chatMessage.updateMany({ where: { id, content: expected }, data: { content: next } });
    return result.count === 1;
  }

  async addMessage(threadId: string, role: ChatRole, content: string): Promise<ChatMessage> {
    return toMessage(await this.client.chatMessage.create({ data: { threadId, role, content } }));
  }
}
