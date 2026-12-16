import type {
  ChatAssistant,
  ChatAssistantFields,
  ChatMessage,
  ChatRole,
  ChatThread,
  UsageClaim,
} from "@/domain/chat";

export interface ChatAssistantRepository {
  findAll(): Promise<ChatAssistant[]>;
  findById(id: string): Promise<ChatAssistant | null>;
  findNames(): Promise<string[]>;
  create(fields: ChatAssistantFields): Promise<ChatAssistant>;
  update(id: string, fields: ChatAssistantFields): Promise<ChatAssistant>;
  delete(id: string): Promise<void>;
}

export interface NewChatThread {
  title: string;
  assistantId: string | null;
  assistantName: string;
}

export interface ChatThreadRepository {
  findAll(): Promise<ChatThread[]>;
  findById(id: string): Promise<ChatThread | null>;
  create(data: NewChatThread): Promise<ChatThread>;
  rename(id: string, title: string): Promise<ChatThread>;
  touch(id: string, now: Date): Promise<void>;
  delete(id: string): Promise<void>;
  findMessages(threadId: string): Promise<ChatMessage[]>;
  findRecentMessages(threadId: string, limit: number): Promise<ChatMessage[]>;
  addMessage(threadId: string, role: ChatRole, content: string): Promise<ChatMessage>;
  replaceMessageContent(id: string, expected: string, next: string): Promise<boolean>;
}

export interface ChatUsageRepository {
  claim(dateKey: string, limit: number, now: Date, lockUntil: Date): Promise<UsageClaim>;
  release(dateKey: string): Promise<void>;
}
