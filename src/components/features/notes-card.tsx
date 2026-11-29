"use client";

import { useRef, useState } from "react";
import { CheckCircle2, Loader2, NotebookPen, SquareKanban } from "lucide-react";
import { saveNotes } from "@/actions/study-day-actions";
import { NoteToKanbanForm } from "@/components/features/note-to-kanban-form";
import { Button } from "@/components/ui/button";
import { CardTitle, GlassCard } from "@/components/ui/glass-card";
import { useDebouncedCallback } from "@/lib/use-debounced-callback";
import { suggestCardTitle } from "@/services/note-card-title";

type SaveStatus = "idle" | "saving" | "saved" | "error";

const AUTOSAVE_DELAY_MS = 800;

const STATUS_LABELS: Record<SaveStatus, string> = {
  idle: "",
  saving: "Salvando…",
  saved: "Salvo",
  error: "Não foi possível salvar",
};

interface NotesCardProps {
  studyDayId: string;
  initialNotes: string;
}

export function NotesCard({ studyDayId, initialNotes }: NotesCardProps) {
  const [notes, setNotes] = useState(initialNotes);
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [draftTitle, setDraftTitle] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const notesRef = useRef<HTMLTextAreaElement>(null);

  const autosave = useDebouncedCallback(async (value: string) => {
    const result = await saveNotes({ studyDayId, notes: value });
    setStatus(result.ok ? "saved" : "error");
  }, AUTOSAVE_DELAY_MS);

  function handleChange(value: string) {
    setNotes(value);
    setStatus("saving");
    autosave.schedule(value);
  }

  function openKanbanForm() {
    const field = notesRef.current;
    const selection = { start: field?.selectionStart ?? 0, end: field?.selectionEnd ?? 0 };
    setConfirmation(null);
    setDraftTitle(suggestCardTitle(notes, selection));
  }

  function handleCreated(message: string) {
    setDraftTitle(null);
    setConfirmation(message);
  }

  return (
    <GlassCard ariaLabel="Notas do dia">
      <CardTitle
        icon={<NotebookPen aria-hidden className="size-5 text-accent-ink" />}
        action={
          <span
            role="status"
            aria-live="polite"
            className="flex items-center gap-1.5 text-sm font-semibold text-ink-soft"
          >
            {status === "saving" ? (
              <Loader2 aria-hidden className="size-4 animate-spin" />
            ) : null}
            {status === "saved" ? (
              <CheckCircle2 aria-hidden className="size-4 text-success" />
            ) : null}
            {STATUS_LABELS[status]}
          </span>
        }
      >
        Notas do dia
      </CardTitle>
      <label htmlFor="notas-do-dia" className="sr-only">
        Anotações sobre o estudo de hoje
      </label>
      <textarea
        id="notas-do-dia"
        ref={notesRef}
        value={notes}
        onChange={(event) => handleChange(event.target.value)}
        rows={7}
        placeholder="O que você aprendeu? Dúvidas, ideias e links..."
        className="w-full resize-y rounded-md border border-line bg-surface-2 p-4 text-sm leading-relaxed text-ink placeholder:text-ink-faint"
      />
      {draftTitle === null ? (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button variant="secondary" size="md" icon={SquareKanban} onClick={openKanbanForm}>
            Adicionar ao Kanban
          </Button>
          <p role="status" aria-live="polite" className="text-sm font-semibold text-success">
            {confirmation}
          </p>
        </div>
      ) : (
        <NoteToKanbanForm
          studyDayId={studyDayId}
          initialTitle={draftTitle}
          onCreated={handleCreated}
          onCancel={() => setDraftTitle(null)}
        />
      )}
    </GlassCard>
  );
}
