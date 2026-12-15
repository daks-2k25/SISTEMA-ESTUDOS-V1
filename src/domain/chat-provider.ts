import type { ChatTurn } from "@/domain/chat";

export interface ChatProviderRequest {
  systemInstruction: string;
  turns: ChatTurn[];
  signal: AbortSignal;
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
