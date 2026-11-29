import { connection } from "next/server";
import { MessageSquareText } from "lucide-react";
import { PromptGallery } from "@/components/features/prompts/prompt-gallery";
import { promptRepository } from "@/lib/repositories";
import { listPrompts } from "@/use-cases/prompts";

export async function PromptsSection() {
  await connection();
  const prompts = await listPrompts(promptRepository);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6">
      <header className="space-y-2">
        <h1 className="glitch-title flex items-center gap-2 text-2xl font-extrabold tracking-tight text-ink uppercase sm:text-3xl">
          <MessageSquareText aria-hidden className="size-7 text-accent-ink" />
          Prompts
        </h1>
        <p className="text-sm text-ink-soft">Guarde os prompts do curso e copie com um clique. Use {"{{NOME}}"} para as partes que mudam.</p>
      </header>
      <PromptGallery prompts={prompts} />
    </main>
  );
}
