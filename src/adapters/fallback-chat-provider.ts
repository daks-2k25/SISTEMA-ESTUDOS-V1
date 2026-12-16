import { isBackupChatModel } from "@/domain/chat-models";
import { ChatProviderError, type ChatProvider, type ChatProviderRequest } from "@/domain/chat-provider";
import type { ChatToolbox } from "@/domain/chat-tools";

function trackUse(tools: ChatToolbox, onUse: () => void): ChatToolbox {
  return {
    declarations: tools.declarations,
    execute(name, args) {
      onUse();
      return tools.execute(name, args);
    },
  };
}

function allowsRetry(error: unknown): boolean {
  return !(error instanceof ChatProviderError && error.kind === "blocked");
}

export class FallbackChatProvider implements ChatProvider {
  constructor(
    private readonly primary: ChatProvider,
    private readonly backup: ChatProvider,
  ) {}

  isConfigured(): boolean {
    return this.primary.isConfigured() || this.backup.isConfigured();
  }

  async *stream(request: ChatProviderRequest): AsyncIterable<string> {
    const { model, ...withoutModel } = request;
    if (isBackupChatModel(model) || !this.primary.isConfigured()) {
      yield* this.backup.stream(withoutModel);
      return;
    }
    let committed = false;
    const commit = () => {
      committed = true;
    };
    const tools = request.tools ? trackUse(request.tools, commit) : undefined;
    try {
      for await (const chunk of this.primary.stream({ ...request, tools })) {
        commit();
        yield chunk;
      }
    } catch (error) {
      const canRetry = !committed && !request.signal.aborted && this.backup.isConfigured() && allowsRetry(error);
      if (!canRetry) throw error;
      yield* this.backup.stream(withoutModel);
    }
  }
}
