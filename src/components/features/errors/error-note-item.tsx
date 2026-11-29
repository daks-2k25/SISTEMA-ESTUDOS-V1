"use client";

import { useOptimistic, useState, useTransition } from "react";
import Link from "next/link";
import { CalendarDays, Layers, Plus } from "lucide-react";
import { errorToFlashcard, repeatError } from "@/actions/error-note-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { errorCategoryLabel, type ErrorNote } from "@/domain/error-note";

function originLabel(note: ErrorNote): string | null {
  const parts = [note.dayNumber === null ? null : "Dia " + note.dayNumber, note.courseLesson === null ? null : "Aula " + note.courseLesson];
  const label = parts.filter(Boolean).join(" · ");
  return label === "" ? null : label;
}

function CodeBlock({ label, code, tone }: { label: string; code: string; tone: "danger" | "success" }) {
  return (
    <div className="min-w-0 space-y-1">
      <p className={tone === "danger" ? "text-xs font-bold text-danger" : "text-xs font-bold text-success"}>{label}</p>
      <pre className="overflow-x-auto rounded-md border border-line bg-code p-3 text-xs text-ink">{code}</pre>
    </div>
  );
}

export function ErrorNoteItem({ note }: { note: ErrorNote }) {
  const [timesRepeated, addRepeat] = useOptimistic(note.timesRepeated, (count: number) => count + 1);
  const [hasFlashcard, setHasFlashcard] = useState(note.flashcardId !== null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();
  const origin = originLabel(note);

  function handleRepeat() {
    startTransition(async () => {
      addRepeat(null);
      const result = await repeatError({ errorNoteId: note.id });
      setMessage(result.ok ? null : { ok: false, text: result.error });
    });
  }

  function handleFlashcard() {
    startTransition(async () => {
      const result = await errorToFlashcard({ errorNoteId: note.id });
      if (!result.ok) {
        setMessage({ ok: false, text: result.error });
        return;
      }
      setHasFlashcard(true);
      setMessage({ ok: true, text: result.data.created ? "Flashcard criado para revisar agora." : "Este erro já tinha virado flashcard." });
    });
  }

  return (
    <li className="space-y-3 rounded-md border border-line bg-surface p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="tag">{errorCategoryLabel(note.category)}</Badge>
        {origin && note.dayNumber !== null ? (
          <Link href={"/?dia=" + note.dayNumber} className="inline-flex items-center gap-1 text-xs font-semibold text-accent-ink hover:underline">
            <CalendarDays aria-hidden className="size-3.5" />
            {origin}
          </Link>
        ) : origin ? (
          <span className="text-xs font-semibold text-ink-soft">{origin}</span>
        ) : null}
      </div>
      <p className="font-semibold break-words text-ink">{note.title}</p>
      <p className="text-sm whitespace-pre-line text-ink-soft">{note.description}</p>
      {note.codeWrong || note.codeRight ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {note.codeWrong ? <CodeBlock label="Errado" code={note.codeWrong} tone="danger" /> : null}
          {note.codeRight ? <CodeBlock label="Certo" code={note.codeRight} tone="success" /> : null}
        </div>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs font-bold text-ink-soft">Repetiu {timesRepeated}x</span>
        <Button variant="secondary" size="md" icon={Plus} onClick={handleRepeat} aria-label={"Repeti o erro: " + note.title}>
          +1
        </Button>
        {hasFlashcard ? (
          <Badge tone="success">Já virou flashcard</Badge>
        ) : (
          <Button variant="ghost" size="md" icon={Layers} loading={isPending} onClick={handleFlashcard}>
            Virar flashcard
          </Button>
        )}
      </div>
      {message ? (
        <p role={message.ok ? "status" : "alert"} className={message.ok ? "text-sm font-semibold text-success" : "text-sm font-semibold text-danger"}>
          {message.text}
        </p>
      ) : null}
    </li>
  );
}
