import { FallbackChatProvider } from "@/adapters/fallback-chat-provider";
import { DEFAULT_GEMINI_MODEL, GeminiChatProvider } from "@/adapters/gemini-chat-provider";
import { OpenRouterChatProvider } from "@/adapters/openrouter-chat-provider";
import type { ChatProvider } from "@/domain/chat-provider";

export function createChatProvider(): ChatProvider {
  return new FallbackChatProvider(
    new GeminiChatProvider(process.env.GEMINI_API_KEY, process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL),
    new OpenRouterChatProvider(process.env.OPENROUTER_API_KEY),
  );
}
