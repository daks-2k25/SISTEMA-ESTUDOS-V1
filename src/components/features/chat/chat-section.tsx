import { cookies } from "next/headers";
import { connection } from "next/server";
import { MessageCircle } from "lucide-react";
import { ChatView } from "@/components/features/chat/chat-view";
import { DOUBTS_ASSISTANT_NAME } from "@/domain/default-chat-assistants";
import { createChatProvider } from "@/lib/chat-provider";
import { LAST_ASSISTANT_COOKIE } from "@/lib/chat-assistant-memory";
import { chatAssistantRepository, chatThreadRepository } from "@/lib/repositories";
import { parseRequestedDay } from "@/services/day-selection";
import { listChatAssistants } from "@/use-cases/chat-assistants";
import { getChatThread, listChatThreads } from "@/use-cases/chat-threads";

export type ChatSearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function pickAssistantId(
  params: Record<string, string | string[] | undefined>,
  assistants: Awaited<ReturnType<typeof listChatAssistants>>,
  remembered: string | undefined,
): string | null {
  const ids = new Set(assistants.map((assistant) => assistant.id));
  const requested = firstValue(params.a);
  if (requested && ids.has(requested)) return requested;
  if (firstValue(params.tutor)) {
    const tutor = assistants.find((assistant) => assistant.name === DOUBTS_ASSISTANT_NAME);
    if (tutor) return tutor.id;
  }
  if (remembered && ids.has(remembered)) return remembered;
  return assistants[0]?.id ?? null;
}

export async function ChatSection({ searchParams }: { searchParams: ChatSearchParams }) {
  await connection();
  const params = await searchParams;
  const threadId = firstValue(params.c);
  const [assistants, threads, loaded, cookieStore] = await Promise.all([
    listChatAssistants(chatAssistantRepository),
    listChatThreads(chatThreadRepository),
    threadId ? getChatThread(chatThreadRepository, threadId) : Promise.resolve(null),
    cookies(),
  ]);

  const remembered = cookieStore.get(LAST_ASSISTANT_COOKIE)?.value;
  const assistantId = loaded ? loaded.thread.assistantId : pickAssistantId(params, assistants, remembered);
  const viewKey = loaded ? "conversa-" + loaded.thread.id : "nova-" + (assistantId ?? "nenhum");

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6">
      <header className="space-y-2">
        <h1 className="glitch-title flex items-center gap-2 text-2xl font-extrabold tracking-tight text-ink uppercase sm:text-3xl">
          <MessageCircle aria-hidden className="size-7 text-accent-ink" />
          Chat
        </h1>
      </header>
      <ChatView
        key={viewKey}
        assistants={assistants}
        threads={threads}
        activeThread={loaded?.thread ?? null}
        initialMessages={loaded?.messages ?? []}
        assistantId={assistantId}
        isAvailable={createChatProvider().isConfigured()}
        dayNumber={parseRequestedDay(firstValue(params.dia))}
      />
    </main>
  );
}
