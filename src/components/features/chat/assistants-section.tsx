import { connection } from "next/server";
import { Settings2 } from "lucide-react";
import { AssistantManager } from "@/components/features/chat/assistant-manager";
import { chatAssistantRepository, promptRepository } from "@/lib/repositories";
import { listChatAssistants } from "@/use-cases/chat-assistants";
import { listPrompts } from "@/use-cases/prompts";

export async function AssistantsSection() {
  await connection();
  const [assistants, prompts] = await Promise.all([listChatAssistants(chatAssistantRepository), listPrompts(promptRepository)]);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6">
      <header className="space-y-2">
        <h1 className="glitch-title flex items-center gap-2 text-2xl font-extrabold tracking-tight text-ink uppercase sm:text-3xl">
          <Settings2 aria-hidden className="size-7 text-accent-ink" />
          Assistentes do chat
        </h1>
        <p className="text-sm text-ink-soft">Cada assistente tem nome, instrução própria e suas conversas.</p>
      </header>
      <AssistantManager
        assistants={assistants}
        prompts={prompts.map((prompt) => ({ id: prompt.id, title: prompt.title, content: prompt.content }))}
      />
    </main>
  );
}
