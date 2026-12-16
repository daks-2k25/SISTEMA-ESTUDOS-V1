import { ApiError, FinishReason, GoogleGenAI, ThinkingLevel, type Content, type GenerateContentConfig, type Part } from "@google/genai";
import { ChatProviderError, type ChatProvider, type ChatProviderRequest } from "@/domain/chat-provider";
import type { ChatToolbox } from "@/domain/chat-tools";

export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

const QUOTA_STATUS = 429;
const AUTH_STATUSES = [400, 401, 403];
const MAX_TOOL_ROUNDS = 5;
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

function toolThinking(model: string): GenerateContentConfig {
  return model.startsWith("gemini-3") ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {};
}

function buildConfig(request: ChatProviderRequest, model: string, allowCalls: boolean): GenerateContentConfig {
  const plain: GenerateContentConfig = { systemInstruction: request.systemInstruction, abortSignal: request.signal };
  if (!request.tools) return plain;
  const base = { ...plain, ...toolThinking(model) };
  const functionDeclarations = request.tools.declarations.map((declaration) => ({
    name: declaration.name,
    description: declaration.description,
    parametersJsonSchema: declaration.parameters,
  }));
  if (allowCalls) return { ...base, tools: [{ functionDeclarations }] };
  return {
    ...base,
    systemInstruction: request.systemInstruction + "\n\nResponda agora com o que já consultou, sem chamar mais ferramentas.",
  };
}

async function answerCalls(tools: ChatToolbox, parts: Part[]): Promise<Part[]> {
  const responses: Part[] = [];
  for (const { functionCall } of parts) {
    if (!functionCall?.name) continue;
    responses.push({
      functionResponse: {
        id: functionCall.id,
        name: functionCall.name,
        response: await tools.execute(functionCall.name, functionCall.args),
      },
    });
  }
  return responses;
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
      const contents = toContents(request);
      const model = request.model ?? this.model;
      let hasText = false;
      for (let round = 0; round <= MAX_TOOL_ROUNDS; round += 1) {
        const response = await client.models.generateContentStream({
          model,
          contents,
          config: buildConfig(request, model, round < MAX_TOOL_ROUNDS),
        });
        const parts: Part[] = [];
        let separator = hasText ? "\n\n" : "";
        for await (const chunk of response) {
          const candidate = chunk.candidates?.[0];
          if (candidate?.finishReason && BLOCKING_FINISH_REASONS.includes(candidate.finishReason)) {
            throw new ChatProviderError("blocked");
          }
          for (const part of candidate?.content?.parts ?? []) {
            parts.push(part);
            if (!part.text || part.thought) continue;
            yield separator + part.text;
            separator = "";
            hasText = true;
          }
        }
        if (!request.tools || !parts.some((part) => part.functionCall)) return;
        contents.push({ role: "model", parts }, { role: "user", parts: await answerCalls(request.tools, parts) });
      }
    } catch (error) {
      throw toProviderError(error);
    }
  }
}
