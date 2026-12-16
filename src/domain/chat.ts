export const CHAT_ROLES = ["USER", "ASSISTANT"] as const;

export type ChatRole = (typeof CHAT_ROLES)[number];

export const CHAT_MESSAGE_MAX_LENGTH = 4_000;
export const CHAT_DAILY_LIMIT = 40;
export const CHAT_RESPONSE_TIMEOUT_MS = 30_000;
export const CHAT_LOCK_MS = 35_000;
export const CHAT_TOOLS_TIMEOUT_MS = 55_000;
export const CHAT_TOOLS_LOCK_MS = 60_000;
export const CHAT_SUMMARY_MAX_LENGTH = 8_000;
export const CHAT_NOTES_MAX_LENGTH = 4_000;
export const CHAT_THREAD_TITLE_MAX_LENGTH = 80;

export const ASSISTANT_NAME_MAX_LENGTH = 60;
export const ASSISTANT_DESCRIPTION_MAX_LENGTH = 200;
export const ASSISTANT_INSTRUCTION_MAX_LENGTH = 20_000;
export const ASSISTANT_HISTORY_MIN = 10;
export const ASSISTANT_HISTORY_MAX = 40;
export const ASSISTANT_HISTORY_DEFAULT = 20;

export const CHAT_UNAVAILABLE_MESSAGE = "Chat indisponível: configure a chave do Gemini";
export const CHAT_LIMIT_MESSAGE = "Limite diário do chat atingido. Volta amanhã.";
export const CHAT_BUSY_MESSAGE = "Já existe uma resposta em andamento. Aguarde terminar.";
export const CHAT_GENERIC_ERROR_MESSAGE = "Não foi possível obter a resposta agora. Tente novamente.";

export const REMOVED_ASSISTANT_BADGE = "assistente removido";

export interface ChatAssistantFields {
  name: string;
  description: string | null;
  instruction: string;
  useDayContext: boolean;
  attachCourseSummary: boolean;
  historyLimit: number;
  quizGenerator: boolean;
}

export interface ChatAssistant extends ChatAssistantFields {
  id: string;
  position: number;
  createdAt: Date;
}

export interface ChatThread {
  id: string;
  title: string;
  assistantId: string | null;
  assistantName: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  role: ChatRole;
  content: string;
  createdAt: Date;
}

export interface ChatTurn {
  role: ChatRole;
  content: string;
}

export type UsageClaim = "ok" | "limit" | "busy";
