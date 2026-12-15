"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, MessageSquarePlus, PanelLeft, Settings2, ShieldAlert } from "lucide-react";
import { ChatComposer } from "@/components/features/chat/chat-composer";
import { ChatMessageList } from "@/components/features/chat/chat-message-list";
import { ChatSidebar } from "@/components/features/chat/chat-sidebar";
import { useChatStream } from "@/components/features/chat/use-chat-stream";
import { buttonStyles } from "@/components/ui/button-styles";
import { GlassCard } from "@/components/ui/glass-card";
import {
  CHAT_UNAVAILABLE_MESSAGE,
  REMOVED_ASSISTANT_BADGE,
  type ChatAssistant,
  type ChatMessage,
  type ChatThread,
} from "@/domain/chat";
import { rememberAssistant } from "@/lib/chat-assistant-memory";
import { cn } from "@/lib/cn";

interface ChatViewProps {
  assistants: ChatAssistant[];
  threads: ChatThread[];
  activeThread: ChatThread | null;
  initialMessages: ChatMessage[];
  assistantId: string | null;
  isAvailable: boolean;
  dayNumber: number | null;
}

const PRIVACY_NOTICE = "As mensagens são enviadas ao Google (Gemini). Não cole senhas, chaves ou dados pessoais.";
const NO_ASSISTANT_VALUE = "";

function AssistantPicker({ assistants, value, onChange }: { assistants: ChatAssistant[]; value: string; onChange: (id: string) => void }) {
  const selected = assistants.find((assistant) => assistant.id === value);
  return (
    <div className="min-w-0 flex-1 space-y-1">
      <label className="block">
        <span className="text-xs font-bold tracking-wider text-ink-soft uppercase">Assistente</span>
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="mt-1 block min-h-11 w-full rounded-md border border-line bg-surface-2 px-3 text-sm font-semibold text-ink"
        >
          {value === NO_ASSISTANT_VALUE ? <option value={NO_ASSISTANT_VALUE}>{REMOVED_ASSISTANT_BADGE}</option> : null}
          {assistants.map((assistant) => (
            <option key={assistant.id} value={assistant.id}>{assistant.name}</option>
          ))}
        </select>
      </label>
      {selected?.description ? <p className="text-xs text-ink-soft">{selected.description}</p> : null}
    </div>
  );
}

function EmptyAssistants() {
  return (
    <GlassCard>
      <div className="space-y-3 text-center">
        <p className="text-ink-soft">Nenhum assistente cadastrado ainda.</p>
        <Link href="/chat/assistentes" className={buttonStyles({ size: "md" })}>
          <Settings2 aria-hidden className="size-5" />
          Gerenciar assistentes
        </Link>
      </div>
    </GlassCard>
  );
}

export function ChatView({ assistants, threads, activeThread, initialMessages, assistantId, isAvailable, dayNumber }: ChatViewProps) {
  const router = useRouter();
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const isRemovedAssistant = activeThread !== null && activeThread.assistantId === null;
  const target = { threadId: activeThread?.id ?? null, assistantId, dayNumber };
  const { messages, isStreaming, error, announcement, send, stop } = useChatStream(initialMessages, target);

  function selectAssistant(id: string) {
    rememberAssistant(id);
    router.push("/chat?a=" + id);
  }

  if (assistants.length === 0 && !activeThread) return <EmptyAssistants />;

  return (
    <div className="grid gap-4 lg:grid-cols-[18rem_1fr]">
      <aside className={cn("rounded-md border border-line bg-surface", isDrawerOpen ? "block" : "hidden lg:block")}>
        <ChatSidebar threads={threads} activeThreadId={activeThread?.id ?? null} />
      </aside>

      <div className="flex min-w-0 flex-col rounded-md border border-line bg-surface">
        <div className="flex flex-wrap items-end gap-3 border-b border-line p-3">
          <button
            type="button"
            aria-expanded={isDrawerOpen}
            onClick={() => setDrawerOpen((open) => !open)}
            className={cn(buttonStyles({ variant: "secondary", size: "md" }), "lg:hidden")}
          >
            <PanelLeft aria-hidden className="size-5" />
            Conversas
          </button>
          <AssistantPicker assistants={assistants} value={assistantId ?? NO_ASSISTANT_VALUE} onChange={selectAssistant} />
          <div className="flex flex-wrap gap-2">
            {assistantId ? (
              <Link href={"/chat?a=" + assistantId} className={buttonStyles({ variant: "secondary", size: "md" })}>
                <MessageSquarePlus aria-hidden className="size-5" />
                Nova conversa com este assistente
              </Link>
            ) : null}
            <Link href="/chat/assistentes" className={buttonStyles({ variant: "secondary", size: "md" })}>
              <Settings2 aria-hidden className="size-5" />
              Gerenciar assistentes
            </Link>
          </div>
        </div>

        {!isAvailable ? (
          <p role="alert" className="flex items-center gap-2 border-b border-line bg-surface-2 p-3 text-sm font-semibold text-warning">
            <AlertTriangle aria-hidden className="size-4" />
            {CHAT_UNAVAILABLE_MESSAGE}
          </p>
        ) : null}
        {isRemovedAssistant ? (
          <p className="border-b border-line bg-surface-2 p-3 text-sm text-ink-soft">
            Este assistente foi removido. Você pode ler a conversa, mas para continuar escolha outro assistente.
          </p>
        ) : null}

        <div role="log" aria-label="Conversa" aria-live="off" className="max-h-[60dvh] min-h-64 overflow-y-auto">
          <ChatMessageList messages={messages} isStreaming={isStreaming} dayNumber={dayNumber} />
        </div>
        <p role="status" className="sr-only">{announcement}</p>
        {error ? <p role="alert" className="border-t border-line p-3 text-sm font-semibold text-danger">{error}</p> : null}

        <ChatComposer
          disabled={!isAvailable || isRemovedAssistant || (!activeThread && !assistantId)}
          isStreaming={isStreaming}
          quizControls={assistants.find((assistant) => assistant.id === assistantId)?.quizGenerator ?? false}
          onSend={send}
          onStop={stop}
        />
        <p className="flex items-center gap-2 border-t border-line px-3 py-2 text-xs text-ink-soft">
          <ShieldAlert aria-hidden className="size-4 shrink-0" />
          {PRIVACY_NOTICE}
        </p>
      </div>
    </div>
  );
}
