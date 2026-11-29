"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Save } from "lucide-react";
import { ideaFieldsSchema } from "@/actions/idea-schemas";
import { Button } from "@/components/ui/button";
import { ModalDialog } from "@/components/ui/modal-dialog";
import {
  DEFAULT_IDEA_PRIORITY,
  IDEA_CATEGORIES,
  IDEA_DETAIL_MAX_LENGTH,
  IDEA_PRIORITIES,
  IDEA_TITLE_MAX_LENGTH,
  type IdeaCardFields,
} from "@/domain/idea";

interface IdeaCardDialogProps {
  heading: string | null;
  initial: IdeaCardFields | null;
  onClose: () => void;
  onSubmit: (fields: IdeaCardFields) => Promise<string | null>;
}

const FIELD_CLASS = "w-full rounded-md border border-line bg-surface-2 px-3 py-2.5 text-sm text-ink placeholder:text-ink-faint";
const LABEL_CLASS = "text-sm font-semibold text-ink";

function readInput(data: FormData) {
  return {
    title: String(data.get("title") ?? ""),
    detail: String(data.get("detail") ?? ""),
    category: String(data.get("category") ?? ""),
    priority: String(data.get("priority") ?? ""),
  };
}

export function IdeaCardDialog({ heading, initial, onClose, onSubmit }: IdeaCardDialogProps) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleClose() {
    setError(null);
    onClose();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = ideaFieldsSchema.safeParse(readInput(new FormData(event.currentTarget)));
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Revise os campos.");
      return;
    }
    startTransition(async () => {
      const failure = await onSubmit(parsed.data);
      setError(failure);
      if (!failure) onClose();
    });
  }

  return (
    <ModalDialog open={heading !== null} title={heading ?? ""} onClose={handleClose}>
      <form key={heading + (initial?.title ?? "")} onSubmit={handleSubmit} className="space-y-4">
        <label className="block space-y-1.5">
          <span className={LABEL_CLASS}>Título</span>
          <input name="title" required maxLength={IDEA_TITLE_MAX_LENGTH} defaultValue={initial?.title ?? ""} className={FIELD_CLASS} />
        </label>
        <label className="block space-y-1.5">
          <span className={LABEL_CLASS}>Detalhe (opcional)</span>
          <textarea name="detail" rows={3} maxLength={IDEA_DETAIL_MAX_LENGTH} defaultValue={initial?.detail ?? ""} className={FIELD_CLASS} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className={LABEL_CLASS}>Categoria</span>
            <select name="category" defaultValue={initial?.category ?? "MELHORIA"} className={FIELD_CLASS}>
              {IDEA_CATEGORIES.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1.5">
            <span className={LABEL_CLASS}>Prioridade</span>
            <select name="priority" defaultValue={initial?.priority ?? DEFAULT_IDEA_PRIORITY} className={FIELD_CLASS}>
              {IDEA_PRIORITIES.map((priority) => (
                <option key={priority.id} value={priority.id}>
                  {priority.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        {error ? <p role="alert" className="text-sm font-semibold text-danger">{error}</p> : null}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" size="md" onClick={handleClose}>Cancelar</Button>
          <Button type="submit" size="md" icon={Save} loading={isPending}>Salvar ideia</Button>
        </div>
      </form>
    </ModalDialog>
  );
}
