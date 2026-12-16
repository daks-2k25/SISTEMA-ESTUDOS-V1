import type {
  ChatAssistant,
  ChatAssistantFields,
  ChatMessage,
  ChatRole,
  ChatThread,
  UsageClaim,
} from "@/domain/chat";
import type {
  ChatAssistantRepository,
  ChatThreadRepository,
  ChatUsageRepository,
  NewChatThread,
} from "@/repositories/chat-repositories";

export class InMemoryChatAssistantRepository implements ChatAssistantRepository {
  private assistants: ChatAssistant[];
  private sequence = 0;

  constructor(initial: ChatAssistant[] = []) {
    this.assistants = initial.map((assistant) => ({ ...assistant }));
  }

  async findAll(): Promise<ChatAssistant[]> {
    return this.assistants.map((assistant) => ({ ...assistant }));
  }

  async findById(id: string): Promise<ChatAssistant | null> {
    const found = this.assistants.find((assistant) => assistant.id === id);
    return found ? { ...found } : null;
  }

  async findNames(): Promise<string[]> {
    return this.assistants.map((assistant) => assistant.name);
  }

  async create(fields: ChatAssistantFields): Promise<ChatAssistant> {
    this.sequence += 1;
    const assistant: ChatAssistant = {
      ...fields,
      id: "assistente-" + this.sequence,
      position: this.assistants.length,
      createdAt: new Date("2026-12-01T12:00:00.000Z"),
    };
    this.assistants.push(assistant);
    return { ...assistant };
  }

  async update(id: string, fields: ChatAssistantFields): Promise<ChatAssistant> {
    const assistant = this.assistants.find((item) => item.id === id);
    if (!assistant) throw new Error("Assistente não encontrado: " + id);
    return { ...Object.assign(assistant, fields) };
  }

  async delete(id: string): Promise<void> {
    this.assistants = this.assistants.filter((assistant) => assistant.id !== id);
  }
}

export class InMemoryChatThreadRepository implements ChatThreadRepository {
  private threads: ChatThread[] = [];
  private messages: ChatMessage[] = [];
  private sequence = 0;

  constructor(private readonly assistants?: InMemoryChatAssistantRepository) {}

  async findAll(): Promise<ChatThread[]> {
    await this.syncRemovedAssistants();
    return this.threads.map((thread) => ({ ...thread }));
  }

  async findById(id: string): Promise<ChatThread | null> {
    await this.syncRemovedAssistants();
    const found = this.threads.find((thread) => thread.id === id);
    return found ? { ...found } : null;
  }

  async create(data: NewChatThread): Promise<ChatThread> {
    this.sequence += 1;
    const now = new Date("2026-12-01T12:00:00.000Z");
    const thread: ChatThread = { ...data, id: "conversa-" + this.sequence, createdAt: now, updatedAt: now };
    this.threads.push(thread);
    return { ...thread };
  }

  async rename(id: string, title: string): Promise<ChatThread> {
    return { ...Object.assign(this.require(id), { title }) };
  }

  async touch(id: string, now: Date): Promise<void> {
    this.require(id).updatedAt = now;
  }

  async delete(id: string): Promise<void> {
    this.threads = this.threads.filter((thread) => thread.id !== id);
    this.messages = this.messages.filter((message) => message.threadId !== id);
  }

  async findMessages(threadId: string): Promise<ChatMessage[]> {
    return this.messages.filter((message) => message.threadId === threadId).map((message) => ({ ...message }));
  }

  async findRecentMessages(threadId: string, limit: number): Promise<ChatMessage[]> {
    return (await this.findMessages(threadId)).slice(-limit);
  }

  async addMessage(threadId: string, role: ChatRole, content: string): Promise<ChatMessage> {
    this.sequence += 1;
    const message: ChatMessage = {
      id: "mensagem-" + this.sequence,
      threadId,
      role,
      content,
      createdAt: new Date(Date.UTC(2026, 11, 1, 12, 0, this.sequence)),
    };
    this.messages.push(message);
    return { ...message };
  }

  async replaceMessageContent(id: string, expected: string, next: string): Promise<boolean> {
    const message = this.messages.find((item) => item.id === id);
    if (!message || message.content !== expected) return false;
    message.content = next;
    return true;
  }

  private require(id: string): ChatThread {
    const found = this.threads.find((thread) => thread.id === id);
    if (!found) throw new Error("Conversa não encontrada: " + id);
    return found;
  }

  private async syncRemovedAssistants(): Promise<void> {
    if (!this.assistants) return;
    const existing = new Set((await this.assistants.findAll()).map((assistant) => assistant.id));
    for (const thread of this.threads) {
      if (thread.assistantId && !existing.has(thread.assistantId)) thread.assistantId = null;
    }
  }
}

export class InMemoryChatUsageRepository implements ChatUsageRepository {
  private readonly counts = new Map<string, number>();
  private activeUntil: Date | null = null;

  async claim(dateKey: string, limit: number, now: Date, lockUntil: Date): Promise<UsageClaim> {
    const count = this.counts.get(dateKey) ?? 0;
    if (count >= limit) return "limit";
    if (this.activeUntil && this.activeUntil > now) return "busy";
    this.counts.set(dateKey, count + 1);
    this.activeUntil = lockUntil;
    return "ok";
  }

  async release(): Promise<void> {
    this.activeUntil = null;
  }

  countOn(dateKey: string): number {
    return this.counts.get(dateKey) ?? 0;
  }
}

export function buildChatAssistant(overrides: Partial<ChatAssistant> = {}): ChatAssistant {
  return {
    id: "assistente-1",
    name: "Tira-dúvidas",
    description: null,
    instruction: "Responda curto.",
    useDayContext: true,
    attachCourseSummary: false,
    historyLimit: 20,
    quizGenerator: false,
    position: 0,
    createdAt: new Date("2026-12-01T12:00:00.000Z"),
    ...overrides,
  };
}

export function buildChatThread(overrides: Partial<ChatThread> = {}): ChatThread {
  return {
    id: "conversa-1",
    title: "O que é closure?",
    assistantId: "assistente-1",
    assistantName: "Tira-dúvidas",
    createdAt: new Date("2026-12-01T12:00:00.000Z"),
    updatedAt: new Date("2026-12-01T12:00:00.000Z"),
    ...overrides,
  };
}

export function buildChatMessage(overrides: Partial<ChatMessage> = {}): ChatMessage {
  return {
    id: "mensagem-1",
    threadId: "conversa-1",
    role: "USER",
    content: "O que é closure?",
    createdAt: new Date("2026-12-01T12:00:00.000Z"),
    ...overrides,
  };
}
