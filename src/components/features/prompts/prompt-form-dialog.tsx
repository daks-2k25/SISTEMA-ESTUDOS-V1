"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Save } from "lucide-react";
import { promptFieldsSchema } from "@/actions/prompt-schemas";
import { Button } from "@/components/ui/button";
import { ModalDialog } from "@/components/ui/modal-dialog";
import {
  DEFAULT_PROMPT_CATEGORY,
  PROMPT_CATEGORIES,
  PROMPT_CONTENT_MAX_LENGTH,
  PROMPT_DESCRIPTION_MAX_LENGTH,
  PROMPT_TITLE_MAX_LENGTH,
  type PromptFields,
} from "@/domain/prompt";
import { cn } from "@/lib/cn";

interface PromptFormDialogProps {
  heading: string | null;
  initial: PromptFields | null;
  onClose: () => void;
  onSubmit: (fields: PromptFields) => Promise<string | null>;
}

const FIELD_CLASS = "w-full rounded-md border border-line bg-surface-2 px-3 py-2.5 text-sm text-ink placeholder:text-ink-faint";
const LABEL_CLASS = "text-sm font-semibold text-ink";

function readInput(data: FormData) {
  return {
    title: String(data.get("title") ?? ""),
    description: String(data.get("description") ?? ""),
    content: String(data.get("content") ?? ""),
    category: String(data.get("category") ?? ""),
  };
}

function PromptForm({ initial, onClose, onSubmit }: Omit<PromptFormDialogProps, "heading">) {
  const [contentLength, setContentLength] = useState(initial?.content.length ?? 0);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const tooLong = contentLength > PROMPT_CONTENT_MAX_LENGTH;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = promptFieldsSchema.safeParse(readInput(new FormData(event.currentTarget)));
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
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
        <label className="block space-y-1.5">
          <span className={LABEL_CLASS}>Título</span>
          <input name="title" required maxLength={PROMPT_TITLE_MAX_LENGTH} defaultValue={initial?.title ?? ""} className={FIELD_CLASS} />
        </label>
        <label className="block space-y-1.5">
          <span className={LABEL_CLASS}>Categoria</span>
          <select name="category" defaultValue={initial?.category ?? DEFAULT_PROMPT_CATEGORY} className={FIELD_CLASS}>
            {PROMPT_CATEGORIES.map((category) => (
              <option key={category.id} value={category.id}>
                {category.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="block space-y-1.5">
        <span className={LABEL_CLASS}>Descrição curta (opcional)</span>
        <input
          name="description"
          maxLength={PROMPT_DESCRIPTION_MAX_LENGTH}
          defaultValue={initial?.description ?? ""}
          className={FIELD_CLASS}
        />
      </label>
      <label className="block space-y-1.5">
        <span className="flex items-center justify-between gap-2">
          <span className={LABEL_CLASS}>Conteúdo</span>
          <span aria-live="polite" className={cn("font-mono text-xs", tooLong ? "font-bold text-danger" : "text-ink-faint")}>
            {contentLength.toLocaleString("pt-BR")} / {PROMPT_CONTENT_MAX_LENGTH.toLocaleString("pt-BR")}
          </span>
        </span>
        <textarea
          name="content"
          required
          rows={12}
          spellCheck={false}
          defaultValue={initial?.content ?? ""}
          onChange={(event) => setContentLength(event.target.value.length)}
          placeholder="Use {{NOME}} para partes que mudam, por exemplo {{RESUMO_DE_RETOMADA}}."
          className={FIELD_CLASS + " font-mono"}
        />
      </label>
      {error ? <p role="alert" className="text-sm font-semibold text-danger">{error}</p> : null}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" size="md" onClick={onClose}>Cancelar</Button>
        <Button type="submit" size="md" icon={Save} loading={isPending}>Salvar prompt</Button>
      </div>
    </form>
  );
}

export function PromptFormDialog({ heading, initial, onClose, onSubmit }: PromptFormDialogProps) {
  return (
    <ModalDialog open={heading !== null} title={heading ?? ""} onClose={onClose} className="w-[min(94vw,48rem)]">
      <PromptForm key={heading + (initial?.title ?? "")} initial={initial} onClose={onClose} onSubmit={onSubmit} />
    </ModalDialog>
  );
}
