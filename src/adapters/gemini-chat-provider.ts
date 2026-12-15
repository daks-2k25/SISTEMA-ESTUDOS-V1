import { ApiError, FinishReason, GoogleGenAI, type Content } from "@google/genai";
import { ChatProviderError, type ChatProvider, type ChatProviderRequest } from "@/domain/chat-provider";

export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash";

const QUOTA_STATUS = 429;
const AUTH_STATUSES = [400, 401, 403];
const BLOCKING_FINISH_REASONS: FinishReason[] = [
  FinishReason.SAFETY,
  FinishReason.PROHIBITED_CONTENT,
  FinishReason.BLOCKLIST,
  FinishReason.RECITATION,
];

function toContents(request: ChatProviderRequest): Content[] {
  return request.turns.map((turn) => ({
    role: turn.role === "USER" ? "user" : "model",
    parts: [{ text: turn.content }],
  }));
}

function toProviderError(error: unknown): ChatProviderError {
  if (error instanceof ChatProviderError) return error;
  if (error instanceof ApiError) {
    if (error.status === QUOTA_STATUS) return new ChatProviderError("quota");
    if (AUTH_STATUSES.includes(error.status)) return new ChatProviderError("unavailable");
  }
  return new ChatProviderError("generic");
}

export class GeminiChatProvider implements ChatProvider {
  constructor(
    private readonly apiKey: string | undefined,
    private readonly model: string = DEFAULT_GEMINI_MODEL,
  ) {}

  isConfigured(): boolean {
    return Boolean(this.apiKey && this.apiKey.trim() !== "");
  }

  async *stream(request: ChatProviderRequest): AsyncGenerator<string, void, void> {
    if (!this.isConfigured()) throw new ChatProviderError("unavailable");
    try {
      const client = new GoogleGenAI({ apiKey: this.apiKey });
      const response = await client.models.generateContentStream({
        model: this.model,
        contents: toContents(request),
        config: { systemInstruction: request.systemInstruction, abortSignal: request.signal },
      });
      for await (const chunk of response) {
        const reason = chunk.candidates?.[0]?.finishReason;
        if (reason && BLOCKING_FINISH_REASONS.includes(reason)) throw new ChatProviderError("blocked");
        if (chunk.text) yield chunk.text;
      }
    } catch (error) {
      throw toProviderError(error);
    }
  }
}
