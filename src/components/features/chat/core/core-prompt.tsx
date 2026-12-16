"use client";

import { ArrowUp, DatabaseZap, NotebookPen, Square } from "lucide-react";
import type { useChatComposer } from "@/components/features/chat/use-chat-composer";
import { CHAT_MESSAGE_MAX_LENGTH } from "@/domain/chat";
import { CHAT_MODELS, isChatModelId } from "@/domain/chat-models";
import { cn } from "@/lib/cn";
import { clampQuizCount, QUIZ_COUNT_MAX, QUIZ_COUNT_MIN, QUIZ_MODE_LABELS, QUIZ_MODES, type QuizMode } from "@/services/quiz-request";

interface CorePromptProps {
  composer: ReturnType<typeof useChatComposer>;
  disabled: boolean;
  isStreaming: boolean;
  quizControls: boolean;
  onStop: () => void;
}

const FIELD = "min-h-9 min-w-0 rounded-full border border-[#a78bfa]/25 bg-[#0c0624]/70 px-3 text-xs font-semibold text-[#f5f2fc] disabled:opacity-50";
const SEND = "flex size-11 shrink-0 items-center justify-center rounded-full bg-[#ff5a1f] text-[#150b33] transition hover:scale-105 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fde047] disabled:pointer-events-none disabled:opacity-40";

function toggleClass(active: boolean): string {
  return cn(
    "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-[#fde047] disabled:opacity-50",
    active ? "border-[#fde047] bg-[#fde047] text-[#150b33]" : "border-[#a78bfa]/25 bg-[#0c0624]/70 text-[#cfc6ee] hover:border-[#a78bfa]/60",
  );
}

export function CorePrompt({ composer, disabled, isStreaming, quizControls, onStop }: CorePromptProps) {
  const locked = disabled || isStreaming;
  return (
    <form onSubmit={composer.handleSubmit} className="w-full max-w-2xl space-y-2">
      <div className="flex items-end gap-2 rounded-[1.75rem] border border-[#a78bfa]/35 bg-[#0c0624]/80 py-2 pr-2 pl-5 shadow-[0_0_40px_rgba(124,58,237,0.35)] backdrop-blur-xl focus-within:border-[#ff5a1f]/70">
        <label className="min-w-0 flex-1">
          <span className="sr-only">Mensagem</span>
          <textarea value={composer.text} onChange={(event) => composer.setText(event.target.value)} onKeyDown={composer.handleKeyDown} rows={1} disabled={disabled} placeholder="Pergunte à IA sobre os seus estudos" className="block max-h-40 min-h-11 w-full resize-none bg-transparent py-3 text-sm text-[#f5f2fc] outline-none [field-sizing:content] placeholder:text-[#9d91c9] disabled:opacity-60" />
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
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button type="button" aria-pressed={composer.useSystem} disabled={locked} onClick={() => composer.setUseSystem(!composer.useSystem)} title="Quando ligado, a IA pode consultar seus dias, notas, Kanban, flashcards, quizzes e erros" className={toggleClass(composer.useSystem)}>
          <DatabaseZap aria-hidden className="size-4" />
          Buscar no sistema
        </button>
        <button type="button" aria-pressed={composer.attachNotes} disabled={locked} onClick={() => composer.setAttachNotes(!composer.attachNotes)} className={toggleClass(composer.attachNotes)}>
          <NotebookPen aria-hidden className="size-4" />
          Notas do dia
        </button>
        <label>
          <span className="sr-only">Modelo</span>
          <select value={composer.model ?? ""} disabled={locked} onChange={(event) => composer.setModel(isChatModelId(event.target.value) ? event.target.value : null)} className={FIELD}>
            <option value="">Modelo padrão</option>
            {CHAT_MODELS.map((option) => (
              <option key={option.id} value={option.id}>{option.label}</option>
            ))}
          </select>
        </label>
        {quizControls ? (
          <>
            <label>
              <span className="sr-only">Tipo de perguntas</span>
              <select value={composer.quizMode} onChange={(event) => composer.setQuizMode(event.target.value as QuizMode)} className={FIELD}>
                {QUIZ_MODES.map((mode) => (
                  <option key={mode} value={mode}>{QUIZ_MODE_LABELS[mode]}</option>
                ))}
              </select>
            </label>
            <label>
              <span className="sr-only">Quantidade de perguntas</span>
              <input type="number" min={QUIZ_COUNT_MIN} max={QUIZ_COUNT_MAX} value={composer.quizCount} onChange={(event) => composer.setQuizCount(clampQuizCount(Number(event.target.value)))} className={cn(FIELD, "w-16")} />
            </label>
          </>
        ) : null}
      </div>
      {composer.tooLong ? <p role="alert" className="text-center text-xs font-bold text-[#fb7185]">Mensagem acima de {CHAT_MESSAGE_MAX_LENGTH.toLocaleString("pt-BR")} caracteres.</p> : null}
    </form>
  );
}
