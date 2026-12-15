import type { ChatAssistant as AssistantRow, PrismaClient } from "@prisma/client";
import type { ChatAssistant, ChatAssistantFields } from "@/domain/chat";
import type { ChatAssistantRepository } from "@/repositories/chat-repositories";

function toAssistant(row: AssistantRow): ChatAssistant {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    instruction: row.instruction,
    useDayContext: row.useDayContext,
    attachCourseSummary: row.attachCourseSummary,
    historyLimit: row.historyLimit,
    quizGenerator: row.quizGenerator,
    position: row.position,
    createdAt: row.createdAt,
  };
}

export class PrismaChatAssistantRepository implements ChatAssistantRepository {
  constructor(private readonly client: PrismaClient) {}

  async findAll(): Promise<ChatAssistant[]> {
    const rows = await this.client.chatAssistant.findMany({ orderBy: [{ position: "asc" }, { createdAt: "asc" }] });
    return rows.map(toAssistant);
  }

  async findById(id: string): Promise<ChatAssistant | null> {
    const row = await this.client.chatAssistant.findUnique({ where: { id } });
    return row ? toAssistant(row) : null;
  }

  async findNames(): Promise<string[]> {
    const rows = await this.client.chatAssistant.findMany({ select: { name: true } });
    return rows.map((row) => row.name);
  }

  async create(fields: ChatAssistantFields): Promise<ChatAssistant> {
    const position = await this.client.chatAssistant.count();
    return toAssistant(await this.client.chatAssistant.create({ data: { ...fields, position } }));
  }

  async update(id: string, fields: ChatAssistantFields): Promise<ChatAssistant> {
    return toAssistant(await this.client.chatAssistant.update({ where: { id }, data: fields }));
  }

  async delete(id: string): Promise<void> {
    await this.client.chatAssistant.delete({ where: { id } });
  }
}
