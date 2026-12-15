import { DEFAULT_GEMINI_MODEL, GeminiChatProvider } from "@/adapters/gemini-chat-provider";
import type { ChatProvider } from "@/domain/chat-provider";

export function createChatProvider(): ChatProvider {
  return new GeminiChatProvider(process.env.GEMINI_API_KEY, process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL);
}
