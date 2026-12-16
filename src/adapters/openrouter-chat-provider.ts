import { ChatProviderError, type ChatProvider, type ChatProviderRequest } from "@/domain/chat-provider";
import type { ChatToolbox } from "@/domain/chat-tools";

export const DEFAULT_OPENROUTER_MODELS = [
  "nvidia/nemotron-3-ultra-550b-a55b:free",
  "nvidia/nemotron-3.5-super-vl:free",
  "openrouter/free",
];

const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";
const MAX_TOOL_ROUNDS = 5;
const QUOTA_STATUSES = [402, 429];
const AUTH_STATUSES = [401, 403];

interface ToolCall {
  id: string;
  type: "function";
  function: { name: string; arguments: string };
}

type Message =
  | { role: "system" | "user"; content: string }
  | { role: "assistant"; content: string; tool_calls?: ToolCall[] }
  | { role: "tool"; tool_call_id: string; content: string };

interface ToolCallDelta {
  index?: number;
  id?: string;
  function?: { name?: string; arguments?: string };
}

interface StreamEvent {
  error?: { code?: number | string };
  choices?: {
    finish_reason?: string | null;
    delta?: { content?: string | null; tool_calls?: ToolCallDelta[] };
  }[];
}

function errorForStatus(status: number): ChatProviderError {
  if (QUOTA_STATUSES.includes(status)) return new ChatProviderError("quota");
  if (AUTH_STATUSES.includes(status)) return new ChatProviderError("unavailable");
  return new ChatProviderError("generic");
}

function initialMessages(request: ChatProviderRequest): Message[] {
  return [
    { role: "system", content: request.systemInstruction },
    ...request.turns.map((turn): Message =>
      turn.role === "USER" ? { role: "user", content: turn.content } : { role: "assistant", content: turn.content },
    ),
  ];
}

function toolDefinitions(tools: ChatToolbox) {
  return tools.declarations.map((declaration) => ({ type: "function" as const, function: declaration }));
}

function parseEvent(line: string): StreamEvent | null {
  if (!line.startsWith("data:")) return null;
  const payload = line.slice(5).trim();
  if (payload === "" || payload === "[DONE]") return null;
  return JSON.parse(payload) as StreamEvent;
}

async function* readEvents(body: ReadableStream<Uint8Array>): AsyncGenerator<StreamEvent, void, void> {
  const decoder = new TextDecoder();
  const reader = body.getReader();
  let buffer = "";
  try {
    for (let step = await reader.read(); !step.done; step = await reader.read()) {
      buffer += decoder.decode(step.value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        const event = parseEvent(line.trim());
        if (event) yield event;
      }
    }
    const last = parseEvent((buffer + decoder.decode()).trim());
    if (last) yield last;
  } finally {
    await reader.cancel().catch(() => undefined);
  }
}

function collectCall(calls: ToolCall[], delta: ToolCallDelta): void {
  const index = delta.index ?? 0;
  const call = (calls[index] ??= { id: "call_" + index, type: "function", function: { name: "", arguments: "" } });
  if (delta.id) call.id = delta.id;
  if (delta.function?.name) call.function.name = delta.function.name;
  if (delta.function?.arguments) call.function.arguments += delta.function.arguments;
}

function parseArguments(raw: string): unknown {
  try {
    return JSON.parse(raw || "{}");
  } catch {
    return {};
  }
}

async function answerCalls(tools: ChatToolbox, calls: ToolCall[]): Promise<Message[]> {
  const answers: Message[] = [];
  for (const call of calls) {
    const result = await tools.execute(call.function.name, parseArguments(call.function.arguments));
    answers.push({ role: "tool", tool_call_id: call.id, content: JSON.stringify(result) });
  }
  return answers;
}

export class OpenRouterChatProvider implements ChatProvider {
  constructor(
    private readonly apiKey: string | undefined,
    private readonly models: string[] = DEFAULT_OPENROUTER_MODELS,
  ) {}

  isConfigured(): boolean {
    return Boolean(this.apiKey && this.apiKey.trim() !== "");
  }

  private async open(request: ChatProviderRequest, messages: Message[], allowCalls: boolean): Promise<ReadableStream<Uint8Array>> {
    const tools = request.tools
      ? { tools: toolDefinitions(request.tools), tool_choice: allowCalls ? "auto" : "none" }
      : {};
    const response = await fetch(ENDPOINT, {
      method: "POST",
      signal: request.signal,
      headers: { Authorization: "Bearer " + this.apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({ models: this.models, messages, stream: true, ...tools }),
    });
    if (!response.ok || !response.body) throw errorForStatus(response.status);
    return response.body;
  }

  async *stream(request: ChatProviderRequest): AsyncGenerator<string, void, void> {
    if (!this.isConfigured()) throw new ChatProviderError("unavailable");
    try {
      const messages = initialMessages(request);
      let hasText = false;
      for (let round = 0; round <= MAX_TOOL_ROUNDS; round += 1) {
        const calls: ToolCall[] = [];
        let text = "";
        let separator = hasText ? "\n\n" : "";
        for await (const event of readEvents(await this.open(request, messages, round < MAX_TOOL_ROUNDS))) {
          if (event.error) throw errorForStatus(Number(event.error.code));
          const choice = event.choices?.[0];
          if (choice?.finish_reason === "content_filter") throw new ChatProviderError("blocked");
          for (const delta of choice?.delta?.tool_calls ?? []) collectCall(calls, delta);
          const content = choice?.delta?.content;
          if (!content || (text === "" && content.trim() === "")) continue;
          yield separator + content;
          separator = "";
          text += content;
          hasText = true;
        }
        if (!request.tools || calls.length === 0) return;
        const requested = calls.filter(Boolean);
        messages.push({ role: "assistant", content: text, tool_calls: requested }, ...(await answerCalls(request.tools, requested)));
      }
    } catch (error) {
      throw error instanceof ChatProviderError ? error : new ChatProviderError("generic");
    }
  }
}
