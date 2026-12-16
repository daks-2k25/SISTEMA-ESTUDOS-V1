import { describe, expect, it, vi } from "vitest";
import { FallbackChatProvider } from "@/adapters/fallback-chat-provider";
import { ChatProviderError, type ChatFailureKind, type ChatProvider, type ChatProviderRequest } from "@/domain/chat-provider";

function provider(run: (request: ChatProviderRequest) => AsyncIterable<string>): ChatProvider {
  return { isConfigured: () => true, stream: run };
}

function failing(kind: ChatFailureKind) {
  return provider(async function* () {
    throw new ChatProviderError(kind);
  });
}

const backup = provider(async function* () {
  yield "reserva";
});

function request(extra: Partial<ChatProviderRequest> = {}): ChatProviderRequest {
  return { systemInstruction: "", turns: [], signal: new AbortController().signal, ...extra };
}

async function collect(stream: AsyncIterable<string>): Promise<string[]> {
  const chunks: string[] = [];
  for await (const chunk of stream) chunks.push(chunk);
  return chunks;
}

describe("FallbackChatProvider", () => {
  it("usa o principal quando ele responde", async () => {
    const primary = provider(async function* () {
      yield "gemini";
    });
    expect(await collect(new FallbackChatProvider(primary, backup).stream(request()))).toEqual(["gemini"]);
  });

  it.each(["quota", "generic", "unavailable"] as const)("passa para a reserva em %s", async (kind) => {
    expect(await collect(new FallbackChatProvider(failing(kind), backup).stream(request()))).toEqual(["reserva"]);
  });

  it("não contorna o filtro de segurança", async () => {
    await expect(collect(new FallbackChatProvider(failing("blocked"), backup).stream(request()))).rejects.toMatchObject({ kind: "blocked" });
  });

  it("não troca depois de já ter respondido em parte", async () => {
    const primary = provider(async function* () {
      yield "metade";
      throw new ChatProviderError("generic");
    });
    await expect(collect(new FallbackChatProvider(primary, backup).stream(request()))).rejects.toMatchObject({ kind: "generic" });
  });

  it("não troca depois de o principal ter usado uma ferramenta", async () => {
    const execute = vi.fn(async () => ({}));
    const primary = provider(async function* (req) {
      await req.tools?.execute("criar", {});
      throw new ChatProviderError("quota");
    });
    const stream = new FallbackChatProvider(primary, backup).stream(request({ tools: { declarations: [], execute } }));
    await expect(collect(stream)).rejects.toMatchObject({ kind: "quota" });
    expect(execute).toHaveBeenCalledTimes(1);
  });

  it("vai direto na reserva quando ela é escolhida no seletor", async () => {
    const run = vi.fn();
    const primary: ChatProvider = { isConfigured: () => true, stream: run };
    expect(await collect(new FallbackChatProvider(primary, backup).stream(request({ model: "openrouter-free" })))).toEqual(["reserva"]);
    expect(run).not.toHaveBeenCalled();
  });
});
