"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import { Send, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CHAT_MESSAGE_MAX_LENGTH } from "@/domain/chat";
import { cn } from "@/lib/cn";
import type { OutgoingMessage } from "@/components/features/chat/use-chat-stream";

interface ChatComposerProps {
  disabled: boolean;
  isStreaming: boolean;
  onSend: (message: OutgoingMessage) => void;
  onStop: () => void;
}

export function ChatComposer({ disabled, isStreaming, onSend, onStop }: ChatComposerProps) {
  const [text, setText] = useState("");
  const [attachNotes, setAttachNotes] = useState(false);
  const trimmed = text.trim();
  const tooLong = text.length > CHAT_MESSAGE_MAX_LENGTH;
  const canSend = !disabled && !isStreaming && trimmed !== "" && !tooLong;

  function submit() {
    if (!canSend) return;
    onSend({ message: trimmed, attachNotes });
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
