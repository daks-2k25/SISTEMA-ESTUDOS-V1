"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { History, Maximize2, MessageSquarePlus, Minimize2, Settings2, X, type LucideIcon } from "lucide-react";
import { PanelConversation } from "@/components/features/chat/panel/panel-conversation";
import { PanelSky, PixelAstronaut } from "@/components/features/chat/panel/panel-decor";
import { useChatPanel } from "@/components/features/chat/panel/use-chat-panel";
import type { ChatAssistant, ChatThread } from "@/domain/chat";
import "./chat-panel.css";
import "@/components/features/chat/chat-light.css";

interface AiChatPanelProps {
  open: boolean;
  onClose: () => void;
}

const ACTION = "inline-flex size-8 items-center justify-center border-2 border-[#a78bfa]/40 text-[#cfc6ee] transition hover:bg-[#a78bfa] hover:text-[#150b33] focus-visible:outline-2 focus-visible:outline-[#fde047] disabled:opacity-40";

function useCloseOnEscape(active: boolean, close: () => void) {
  useEffect(() => {
    if (!active) return;
    function handle(event: KeyboardEvent) {
      if (event.key === "Escape" && !document.querySelector("dialog[open]")) close();
    }
    document.addEventListener("keydown", handle);
    return () => document.removeEventListener("keydown", handle);
  }, [active, close]);
}

function IconButton({ label, Icon, onClick, disabled, pressed }: { label: string; Icon: LucideIcon; onClick: () => void; disabled?: boolean; pressed?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-label={label} aria-pressed={pressed} title={label} className={ACTION}>
      <Icon aria-hidden className="size-4" />
    </button>
  );
}

function ThreadList({ threads, assistants, activeId, onOpen, onNavigate }: { threads: ChatThread[]; assistants: ChatAssistant[]; activeId: string | null; onOpen: (id: string) => void; onNavigate: () => void }) {
  return (
    <nav aria-label="Conversas salvas" className="relative min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
      <p className="text-[10px] tracking-wider text-[#fde047] uppercase">✦ diário de bordo</p>
      {threads.length === 0 ? <p className="text-xs text-[#cfc6ee]">Nenhuma conversa salva ainda.</p> : null}
      {threads.map((thread) => (
        <button key={thread.id} type="button" onClick={() => onOpen(thread.id)} aria-current={thread.id === activeId || undefined} className="block w-full border-4 border-[#a78bfa]/60 bg-[#150b33]/90 p-3 text-left text-xs transition hover:border-[#fde047] aria-[current]:border-[#ff5a1f]">
          <span className="block truncate font-bold">{thread.title}</span>
          <span className="mt-1 block text-[10px] text-[#9d91c9]">{assistants.find((assistant) => assistant.id === thread.assistantId)?.name ?? "assistente removido"}</span>
        </button>
      ))}
      <div className="space-y-2 pt-2 text-[11px]">
        <Link href="/chat" onClick={onNavigate} className="block text-[#cfc6ee] underline hover:text-[#fde047]">Abrir a página do chat (renomear e excluir conversas)</Link>
        <Link href="/chat/assistentes" onClick={onNavigate} className="flex items-center gap-2 text-[#cfc6ee] underline hover:text-[#fde047]"><Settings2 aria-hidden className="size-4" />Gerenciar assistentes</Link>
      </div>
    </nav>
  );
}

export function AiChatPanel({ open, onClose }: AiChatPanelProps) {
  const panel = useChatPanel(open);
  const [expanded, setExpanded] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [isBusy, setBusy] = useState(false);
  useCloseOnEscape(open, onClose);

  const { data, session } = panel;

  async function openThread(threadId: string) {
    if (await panel.openThread(threadId)) setShowHistory(false);
  }

  function startNew(assistantId: string | null) {
    panel.startNew(assistantId);
    setShowHistory(false);
  }

  return createPortal(
    <aside aria-label="Chat com a IA" data-open={open} data-expanded={expanded} className="chat-panel border-4 border-[#a78bfa] bg-[linear-gradient(165deg,#0c0624,#150b33_55%,#2f1f62)] font-mono shadow-[8px_8px_0_rgba(0,0,0,0.5),0_0_60px_rgba(167,139,250,0.3)]">
      <PanelSky />
      <header className="relative space-y-2 border-b-4 border-[#a78bfa] p-2">
        <div className="flex items-center gap-2">
          <PixelAstronaut />
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-bold uppercase">Mago estelar</p>
            <p className="text-[10px] text-[#fde047]">{isBusy ? "CARREGANDO MAGIA" : "PRONTO"}</p>
            <span className="block h-2.5 w-20 border-2 border-[#a78bfa]"><span data-busy={isBusy} className="chat-panel-energy block h-full bg-[#ff5a1f]" /></span>
          </div>
          <div className="ml-auto flex gap-1">
            <IconButton label="Nova conversa" Icon={MessageSquarePlus} disabled={isBusy || !session} onClick={() => startNew(session?.assistantId ?? data?.assistants[0]?.id ?? null)} />
            <IconButton label="Conversas" Icon={History} disabled={isBusy} pressed={showHistory} onClick={() => setShowHistory((value) => !value)} />
            <IconButton label={expanded ? "Diminuir" : "Expandir"} Icon={expanded ? Minimize2 : Maximize2} onClick={() => setExpanded((value) => !value)} />
            <IconButton label="Fechar" Icon={X} onClick={onClose} />
          </div>
        </div>
        {data && data.assistants.length > 0 && session ? (
          <label className="block">
            <span className="sr-only">Assistente</span>
            <select value={session.assistantId ?? ""} disabled={isBusy} onChange={(event) => startNew(event.target.value)} className="min-h-9 w-full border-2 border-[#a78bfa]/50 bg-[#0c0624] px-2 text-[11px] text-[#f5f2fc] disabled:opacity-50">
              {session.assistantId === null ? <option value="">assistente removido</option> : null}
              {data.assistants.map((assistant) => (
                <option key={assistant.id} value={assistant.id}>{assistant.name}</option>
              ))}
            </select>
          </label>
        ) : null}
      </header>
      {panel.error ? (
        <div role="alert" className="relative flex items-center gap-3 border-b-4 border-[#fb7185] bg-[#24164f] p-3 text-xs text-[#fb7185]">
          <span className="flex-1">{panel.error}</span>
          <button type="button" onClick={panel.refresh} className="border-2 border-current px-2 py-1">Tentar de novo</button>
        </div>
      ) : null}
      {!data || !session ? (
        panel.error ? null : <p role="status" className="relative flex-1 animate-pulse p-6 text-center text-xs text-[#fde047]">* iniciando a nave *</p>
      ) : (
        <>
          {showHistory ? <ThreadList threads={data.threads} assistants={data.assistants} activeId={session.threadId} onOpen={openThread} onNavigate={onClose} /> : null}
          {!showHistory && data.assistants.length === 0 && !session.threadId ? (
            <div className="relative space-y-3 p-6 text-center text-xs">
              <p>Nenhum assistente cadastrado ainda.</p>
              <Link href="/chat/assistentes" onClick={onClose} className="inline-block bg-[#ff5a1f] px-4 py-2 font-bold text-[#150b33]">Gerenciar assistentes</Link>
            </div>
          ) : null}
          <div className={showHistory || (data.assistants.length === 0 && !session.threadId) ? "hidden" : "contents"}>
            <PanelConversation
              key={session.key}
              session={session}
              assistants={data.assistants}
              isAvailable={data.isAvailable}
              onThreadCreated={panel.adoptThread}
              onSettled={panel.refresh}
              onBusyChange={setBusy}
            />
          </div>
        </>
      )}
    </aside>,
    document.body,
  );
}
