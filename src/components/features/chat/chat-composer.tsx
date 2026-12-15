"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import { Send, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CHAT_MESSAGE_MAX_LENGTH } from "@/domain/chat";
import { cn } from "@/lib/cn";
import {
  appendQuizRequest,
  clampQuizCount,
  QUIZ_COUNT_DEFAULT,
  QUIZ_COUNT_MAX,
  QUIZ_COUNT_MIN,
  QUIZ_MODE_LABELS,
  QUIZ_MODES,
  type QuizMode,
} from "@/services/quiz-request";
import type { OutgoingMessage } from "@/components/features/chat/use-chat-stream";

interface ChatComposerProps {
  disabled: boolean;
  isStreaming: boolean;
  quizControls: boolean;
  onSend: (message: OutgoingMessage) => void;
  onStop: () => void;
}

export function ChatComposer({ disabled, isStreaming, quizControls, onSend, onStop }: ChatComposerProps) {
  const [text, setText] = useState("");
  const [attachNotes, setAttachNotes] = useState(false);
  const [quizMode, setQuizMode] = useState<QuizMode>("multipla");
  const [quizCount, setQuizCount] = useState(QUIZ_COUNT_DEFAULT);
  const trimmed = text.trim();
  const tooLong = text.length > CHAT_MESSAGE_MAX_LENGTH;
  const canSend = !disabled && !isStreaming && trimmed !== "" && !tooLong;

  function submit() {
    if (!canSend) return;
    const message = quizControls ? appendQuizRequest(trimmed, { mode: quizMode, count: quizCount }) : trimmed;
    onSend({ message, attachNotes });
    setText("");
    setAttachNotes(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submit();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    submit();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2 border-t border-line p-3">
      <label className="block">
        <span className="sr-only">Mensagem</span>
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={handleKeyDown}
          rows={3}
          disabled={disabled}
          placeholder="Escreva sua mensagem (Enter envia, Shift+Enter quebra a linha)"
          className="w-full rounded-md border border-line bg-surface-2 px-3 py-2.5 text-sm text-ink placeholder:text-ink-faint disabled:opacity-60"
        />
      </label>
      {quizControls ? (
        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink-soft">
            Tipo de perguntas
            <select
              value={quizMode}
              onChange={(event) => setQuizMode(event.target.value as QuizMode)}
              className="min-h-9 rounded-sm border border-line bg-surface-2 px-2 text-sm text-ink"
            >
              {QUIZ_MODES.map((mode) => (
                <option key={mode} value={mode}>{QUIZ_MODE_LABELS[mode]}</option>
              ))}
            </select>
          </label>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink-soft">
            Quantidade
            <input
              type="number"
              min={QUIZ_COUNT_MIN}
              max={QUIZ_COUNT_MAX}
              value={quizCount}
              onChange={(event) => setQuizCount(clampQuizCount(Number(event.target.value)))}
              className="min-h-9 w-16 rounded-sm border border-line bg-surface-2 px-2 text-sm text-ink"
            />
          </label>
        </div>
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink-soft">
            <input type="checkbox" checked={attachNotes} onChange={(event) => setAttachNotes(event.target.checked)} className="size-4" />
            Anexar notas do dia
          </label>
          <span aria-live="polite" className={cn("font-mono text-xs", tooLong ? "font-bold text-danger" : "text-ink-faint")}>
            {text.length.toLocaleString("pt-BR")} / {CHAT_MESSAGE_MAX_LENGTH.toLocaleString("pt-BR")}
          </span>
        </div>
        {isStreaming ? (
          <Button variant="danger" size="md" icon={Square} onClick={onStop}>Parar</Button>
        ) : (
          <Button type="submit" size="md" icon={Send} disabled={!canSend}>Enviar</Button>
        )}
      </div>
    </form>
  );
}
