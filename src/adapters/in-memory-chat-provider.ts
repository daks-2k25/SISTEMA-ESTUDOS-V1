import { ChatProviderError, type ChatFailureKind, type ChatProvider, type ChatProviderRequest } from "@/domain/chat-provider";

export class InMemoryChatProvider implements ChatProvider {
  readonly requests: ChatProviderRequest[] = [];

  constructor(
    private readonly chunks: string[] = ["Olá", ", mundo"],
    private readonly configured = true,
    private readonly failure: ChatFailureKind | null = null,
    private readonly failAfterChunks: number | null = null,
  ) {}

  isConfigured(): boolean {
    return this.configured;
  }

  async *stream(request: ChatProviderRequest): AsyncGenerator<string, void, void> {
    this.requests.push(request);
    if (this.failure && this.failAfterChunks === null) throw new ChatProviderError(this.failure);
    for (const [index, chunk] of this.chunks.entries()) {
      if (this.failure && index === this.failAfterChunks) throw new ChatProviderError(this.failure);
      yield chunk;
    }
  }
}
