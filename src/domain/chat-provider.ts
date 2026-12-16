import type { ChatTurn } from "@/domain/chat";
import type { ChatModelId } from "@/domain/chat-models";
import type { ChatToolbox } from "@/domain/chat-tools";

export interface ChatProviderRequest {
  systemInstruction: string;
  turns: ChatTurn[];
  signal: AbortSignal;
  tools?: ChatToolbox;
  model?: ChatModelId;
}

export type ChatFailureKind = "unavailable" | "quota" | "blocked" | "timeout" | "generic";

export class ChatProviderError extends Error {
  constructor(readonly kind: ChatFailureKind) {
    super(kind);
    this.name = "ChatProviderError";
  }
}

export interface ChatProvider {
  isConfigured(): boolean;
  stream(request: ChatProviderRequest): AsyncIterable<string>;
}
