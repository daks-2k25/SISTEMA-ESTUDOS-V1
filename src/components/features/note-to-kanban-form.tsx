"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Save } from "lucide-react";
import { createCardFromNote } from "@/actions/kanban-actions";
import { noteCardSchema } from "@/actions/kanban-schemas";
import { Button } from "@/components/ui/button";
import {
  CARD_TITLE_MAX_LENGTH,
  KANBAN_COLUMNS,
  NOTE_CARD_DETAIL_MAX_LENGTH,
  columnLabelOf,
} from "@/domain/kanban";

interface NoteToKanbanFormProps {
  studyDayId: string;
  initialTitle: string;
  onCreated: (message: string) => void;
  onCancel: () => void;
}

const FIELD_CLASS = "w-full rounded-md border border-line bg-surface-2 px-3 py-2.5 text-sm text-ink placeholder:text-ink-faint";
const LABEL_CLASS = "text-sm font-semibold text-ink";

function readInput(studyDayId: string, data: FormData) {
  return {
    studyDayId,
    title: String(data.get("title") ?? ""),
    detail: String(data.get("detail") ?? ""),
    column: String(data.get("column") ?? ""),
  };
}

export function NoteToKanbanForm({ studyDayId, initialTitle, onCreated, onCancel }: NoteToKanbanFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = noteCardSchema.safeParse(readInput(studyDayId, new FormData(event.currentTarget)));
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Revise os campos.");
      return;
    }
    startTransition(async () => {
      const result = await createCardFromNote(parsed.data);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      onCreated("Card criado em " + columnLabelOf(parsed.data.column));
    });
  }

  return (
    <form onSubmit={handleSubmit} aria-label="Novo card do Kanban" className="mt-4 space-y-3 rounded-md border border-dashed border-line p-4">
      <label className="block space-y-1.5">
        <span className={LABEL_CLASS}>Título</span>
        <input
          name="title"
          required
          autoFocus
          maxLength={CARD_TITLE_MAX_LENGTH}
          defaultValue={initialTitle}
          placeholder="ex.: Por que o this muda dentro do callback?"
          className={FIELD_CLASS}
        />
      </label>
      <label className="block space-y-1.5">
        <span className={LABEL_CLASS}>Detalhe (opcional)</span>
        <textarea name="detail" rows={3} maxLength={NOTE_CARD_DETAIL_MAX_LENGTH} className={FIELD_CLASS} />
      </label>
      <label className="block space-y-1.5">
        <span className={LABEL_CLASS}>Coluna</span>
        <select name="column" defaultValue="PARA_ESTUDAR" className={FIELD_CLASS}>
          {KANBAN_COLUMNS.map((column) => (
            <option key={column.id} value={column.id}>
              {column.label}
            </option>
          ))}
        </select>
      </label>
      {error ? <p role="alert" className="text-sm font-semibold text-danger">{error}</p> : null}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" size="md" onClick={onCancel}>Cancelar</Button>
        <Button type="submit" size="md" icon={Save} loading={isPending}>Criar card</Button>
      </div>
    </form>
  );
}
