"use client";

import { ArrowUp, DatabaseZap, NotebookPen, Square } from "lucide-react";
import { useChatComposer } from "@/components/features/chat/use-chat-composer";
import type { OutgoingMessage } from "@/components/features/chat/use-chat-stream";
import { CHAT_MESSAGE_MAX_LENGTH } from "@/domain/chat";
import { CHAT_MODELS, isChatModelId } from "@/domain/chat-models";
import { cn } from "@/lib/cn";
import { clampQuizCount, QUIZ_COUNT_MAX, QUIZ_COUNT_MIN, QUIZ_MODE_LABELS, QUIZ_MODES, type QuizMode } from "@/services/quiz-request";

interface PanelComposerProps {
  disabled: boolean;
  isStreaming: boolean;
  quizControls: boolean;
  onSend: (message: OutgoingMessage) => void;
  onStop: () => void;
}

const FIELD = "min-h-9 min-w-0 border-2 border-[#a78bfa]/50 bg-[#0c0624] px-2 text-[11px] text-[#f5f2fc] disabled:opacity-50";
const SEND = "flex size-11 shrink-0 items-center justify-center bg-[#ff5a1f] text-[#150b33] transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fde047] disabled:opacity-40";

function toggleClass(active: boolean): string {
  return cn(
    "inline-flex min-h-9 items-center gap-1.5 border-2 px-2 text-[11px] transition focus-visible:outline-2 focus-visible:outline-[#fde047] disabled:opacity-50",
    active ? "border-[#fde047] bg-[#fde047] text-[#150b33]" : "border-[#a78bfa]/50 text-[#cfc6ee] hover:border-[#a78bfa]",
  );
}

export function PanelComposer({ disabled, isStreaming, quizControls, onSend, onStop }: PanelComposerProps) {
  const composer = useChatComposer({ disabled, isStreaming, quizControls, onSend });
  const locked = disabled || isStreaming;

  return (
    <form onSubmit={composer.handleSubmit} className="relative space-y-2 border-t-4 border-[#a78bfa] bg-[#0c0624]/80 p-3">
      <div className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={composer.useSystem} disabled={locked} onClick={() => composer.setUseSystem(!composer.useSystem)} title="Quando ligado, a IA pode consultar seus dias, notas, Kanban, flashcards, quizzes e erros" className={toggleClass(composer.useSystem)}>
          <DatabaseZap aria-hidden className="size-4" />
          Buscar no sistema
        </button>
        <button type="button" aria-pressed={composer.attachNotes} disabled={locked} onClick={() => composer.setAttachNotes(!composer.attachNotes)} className={toggleClass(composer.attachNotes)}>
          <NotebookPen aria-hidden className="size-4" />
          Notas do dia
        </button>
        <label className="min-w-0 flex-1">
          <span className="sr-only">Modelo</span>
          <select value={composer.model ?? ""} disabled={locked} onChange={(event) => composer.setModel(isChatModelId(event.target.value) ? event.target.value : null)} className={cn(FIELD, "w-full")}>
            <option value="">Modelo padrão</option>
            {CHAT_MODELS.map((option) => (
              <option key={option.id} value={option.id}>{option.label}</option>
            ))}
          </select>
        </label>
      </div>
      {quizControls ? (
        <div className="flex gap-2">
          <label className="min-w-0 flex-1">
            <span className="sr-only">Tipo de perguntas</span>
            <select value={composer.quizMode} onChange={(event) => composer.setQuizMode(event.target.value as QuizMode)} className={cn(FIELD, "w-full")}>
              {QUIZ_MODES.map((mode) => (
                <option key={mode} value={mode}>{QUIZ_MODE_LABELS[mode]}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="sr-only">Quantidade de perguntas</span>
            <input type="number" min={QUIZ_COUNT_MIN} max={QUIZ_COUNT_MAX} value={composer.quizCount} onChange={(event) => composer.setQuizCount(clampQuizCount(Number(event.target.value)))} className={cn(FIELD, "w-16")} />
          </label>
        </div>
      ) : null}
      <div className="flex items-end gap-2">
        <label className="min-w-0 flex-1">
          <span className="sr-only">Mensagem</span>
          <textarea value={composer.text} onChange={(event) => composer.setText(event.target.value)} onKeyDown={composer.handleKeyDown} rows={2} disabled={disabled} placeholder="▶ transmitir mensagem" className={cn(FIELD, "block max-h-40 w-full resize-y py-2 text-xs placeholder:text-[#9d91c9]")} />
        </label>
        {isStreaming ? (
          <button type="button" onClick={onStop} aria-label="Parar" title="Parar" className={SEND}>
            <Square aria-hidden className="size-5" />
          </button>
        ) : (
          <button type="submit" disabled={!composer.canSend} aria-label="Enviar" title="Enviar" className={SEND}>
            <ArrowUp aria-hidden className="size-5" />
          </button>
        )}
      </div>
      {composer.tooLong ? <p role="alert" className="text-[10px] font-bold text-[#fb7185]">Mensagem acima de {CHAT_MESSAGE_MAX_LENGTH.toLocaleString("pt-BR")} caracteres.</p> : null}
      <p className="text-[10px] leading-snug text-[#9d91c9]">Vai pro Google (Gemini) ou, se ele falhar, pro OpenRouter, junto com o que a busca consultar. Não cole senhas ou dados pessoais.</p>
    </form>
  );
}
