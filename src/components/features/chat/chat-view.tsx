"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, History, MessageSquarePlus, Settings2, X } from "lucide-react";
import { ChatMessageList } from "@/components/features/chat/chat-message-list";
import { ChatSidebar } from "@/components/features/chat/chat-sidebar";
import { CorePrompt } from "@/components/features/chat/core/core-prompt";
import { SUGGESTION_SETS, SuggestionChips, type Suggestion } from "@/components/features/chat/core/core-suggestions";
import { Heart, Wave } from "@/components/features/chat/core/core-visuals";
import { useLiveField } from "@/components/features/chat/core/use-live-field";
import { useChatComposer } from "@/components/features/chat/use-chat-composer";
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
import "@/components/features/chat/core/chat-core.css";
import "@/components/features/chat/chat-light.css";

interface ChatViewProps {
  assistants: ChatAssistant[];
  threads: ChatThread[];
  activeThread: ChatThread | null;
  initialMessages: ChatMessage[];
  assistantId: string | null;
  isAvailable: boolean;
  dayNumber: number | null;
}

const PRIVACY_NOTICE = "As mensagens e, com a busca ligada, os dados consultados no sistema são enviados ao Google (Gemini) ou, se ele falhar, ao OpenRouter. Não cole senhas, chaves ou dados pessoais.";
const NO_ASSISTANT_VALUE = "";
const ICON_BUTTON = "inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[#cfc6ee] transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-[#fde047]";

function TopBar({ assistants, assistantId, disabled, onSelect, onHistory }: { assistants: ChatAssistant[]; assistantId: string | null; disabled: boolean; onSelect: (id: string) => void; onHistory: () => void }) {
  const selected = assistants.find((assistant) => assistant.id === assistantId);
  return (
    <div className="relative z-10 flex items-center gap-2 p-4">
      <label className="min-w-0">
        <span className="sr-only">Assistente</span>
        <select value={assistantId ?? NO_ASSISTANT_VALUE} disabled={disabled} title={selected?.description ?? undefined} onChange={(event) => onSelect(event.target.value)} className="min-h-10 w-full max-w-xs rounded-full border border-white/10 bg-[#150b33]/80 px-4 text-xs font-semibold text-[#f5f2fc] disabled:opacity-60">
          {!selected ? <option value={NO_ASSISTANT_VALUE}>{REMOVED_ASSISTANT_BADGE}</option> : null}
          {assistants.map((assistant) => (
            <option key={assistant.id} value={assistant.id}>{assistant.name}</option>
          ))}
        </select>
      </label>
      <span className="ml-auto" />
      {assistantId ? (
        <Link href={"/chat?a=" + assistantId} aria-label="Nova conversa com este assistente" title="Nova conversa com este assistente" className={ICON_BUTTON}>
          <MessageSquarePlus aria-hidden className="size-4" />
        </Link>
      ) : null}
      <button type="button" onClick={onHistory} aria-label="Conversas" title="Conversas" className={ICON_BUTTON}>
        <History aria-hidden className="size-4" />
      </button>
      <Link href="/chat/assistentes" aria-label="Gerenciar assistentes" title="Gerenciar assistentes" className={ICON_BUTTON}>
        <Settings2 aria-hidden className="size-4" />
      </Link>
    </div>
  );
}

function HistoryDrawer({ threads, activeThreadId, onClose }: { threads: ChatThread[]; activeThreadId: string | null; onClose: () => void }) {
  return (
    <aside aria-label="Conversas" className="core-in absolute inset-y-3 right-3 z-20 flex w-[min(20rem,calc(100%-1.5rem))] flex-col rounded-3xl border border-[#a78bfa]/30 bg-[#0c0624]/95 backdrop-blur-xl">
      <div className="flex items-center justify-between p-3 pl-5">
        <p className="text-sm font-semibold">Conversas</p>
        <button type="button" onClick={onClose} aria-label="Fechar conversas" className={ICON_BUTTON}>
          <X aria-hidden className="size-4" />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        <ChatSidebar threads={threads} activeThreadId={activeThreadId} />
      </div>
    </aside>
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

function phaseOf(messages: ChatMessage[], isStreaming: boolean, hasText: boolean): "idle" | "thinking" | "typing" {
  if (isStreaming) return messages[messages.length - 1]?.content ? "typing" : "thinking";
  return hasText ? "typing" : "idle";
}

export function ChatView({ assistants, threads, activeThread, initialMessages, assistantId, isAvailable, dayNumber }: ChatViewProps) {
  const router = useRouter();
  const stageRef = useLiveField<HTMLElement>();
  const [isHistoryOpen, setHistoryOpen] = useState(false);
  const [clicks, setClicks] = useState(0);
  const isRemovedAssistant = activeThread !== null && activeThread.assistantId === null;
  const target = { threadId: activeThread?.id ?? null, assistantId, dayNumber };
  const { messages, isStreaming, error, announcement, send, stop } = useChatStream(initialMessages, target);
  const disabled = !isAvailable || isRemovedAssistant || (!activeThread && !assistantId);
  const quizControls = assistants.find((assistant) => assistant.id === assistantId)?.quizGenerator ?? false;
  const composer = useChatComposer({ disabled, isStreaming, quizControls, onSend: send });

  function selectAssistant(id: string) {
    rememberAssistant(id);
    router.push("/chat?a=" + id);
  }

  function sendSuggestion(suggestion: Suggestion) {
    void send({ message: suggestion.text, attachNotes: false, useSystem: suggestion.useSystem, model: composer.model });
  }

  if (assistants.length === 0 && !activeThread) return <EmptyAssistants />;

  const prompt = <CorePrompt composer={composer} disabled={disabled} isStreaming={isStreaming} quizControls={quizControls} onStop={stop} />;
  const notice = !isAvailable
    ? CHAT_UNAVAILABLE_MESSAGE
    : isRemovedAssistant
      ? "Este assistente foi removido. Você pode ler a conversa, mas para continuar escolha outro assistente."
      : null;

  return (
    <section ref={stageRef} data-phase={phaseOf(messages, isStreaming, composer.text !== "")} className="core-chat">
      <TopBar assistants={assistants} assistantId={assistantId} disabled={isStreaming} onSelect={selectAssistant} onHistory={() => setHistoryOpen((open) => !open)} />
      {notice ? (
        <p role="alert" className="relative mx-4 mb-2 flex items-center gap-2 rounded-2xl border border-[#fbbf24]/40 bg-[#0c0624]/70 p-3 text-xs font-semibold text-[#fbbf24]">
          <AlertTriangle aria-hidden className="size-4 shrink-0" />
          {notice}
        </p>
      ) : null}
      {messages.length === 0 ? (
        <div className="relative flex min-h-0 flex-1 flex-col items-center gap-6 overflow-y-auto px-6 pb-4 text-center [justify-content:safe_center]">
          <div className="flex h-36 w-full shrink-0 items-center gap-8">
            <Wave count={26} />
            <Heart letters={composer.text.length} clicks={clicks} onClick={() => setClicks((value) => value + 1)} />
            <Wave count={26} reverse />
          </div>
          <h2 className="core-in text-3xl font-light tracking-tight sm:text-4xl">O que você quer aprender hoje, <span className="text-[#ff8a5c]">Thiago</span>?</h2>
          {prompt}
          <SuggestionChips key={clicks} suggestions={SUGGESTION_SETS[clicks % SUGGESTION_SETS.length]} disabled={disabled || isStreaming} onPick={sendSuggestion} />
          <p className="max-w-xl text-[10px] leading-snug text-[#9d91c9]">{PRIVACY_NOTICE}</p>
        </div>
      ) : (
        <>
          <div className="relative flex h-14 shrink-0 items-center gap-5 px-6">
            <Wave count={20} />
            <span aria-hidden className="w-11 shrink-0"><span className="core-orb" /></span>
            <Wave count={20} reverse />
          </div>
          <div role="log" aria-label="Conversa" aria-live="off" className="relative min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto w-full max-w-3xl">
              <ChatMessageList messages={messages} isStreaming={isStreaming} dayNumber={dayNumber} threadId={activeThread?.id ?? null} />
            </div>
          </div>
          <div className="relative flex flex-col items-center gap-2 p-4">
            {prompt}
            <p className="text-center text-[10px] leading-snug text-[#9d91c9]">{PRIVACY_NOTICE}</p>
          </div>
        </>
      )}
      <p role="status" className="sr-only">{announcement}</p>
      {error ? <p role="alert" className="relative mx-4 mb-3 rounded-2xl border border-[#fb7185]/40 bg-[#0c0624]/80 p-3 text-xs font-semibold text-[#fb7185]">{error}</p> : null}
      {isHistoryOpen ? <HistoryDrawer threads={threads} activeThreadId={activeThread?.id ?? null} onClose={() => setHistoryOpen(false)} /> : null}
    </section>
  );
}
