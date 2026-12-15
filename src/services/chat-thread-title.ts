import { CHAT_THREAD_TITLE_MAX_LENGTH } from "@/domain/chat";

export function titleFromMessage(message: string): string {
  const flat = message.replace(/\s+/g, " ").trim();
  return flat.slice(0, CHAT_THREAD_TITLE_MAX_LENGTH).trim() || "Nova conversa";
}
