"use client";

import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { Save, X } from "lucide-react";
import { LABEL_COLOR_STYLES } from "@/components/features/kanban/label-colors";
import { Button } from "@/components/ui/button";
import { LABEL_COLORS, type KanbanCardFields, type LabelColor } from "@/domain/kanban";
import { ROADMAP_SECTIONS } from "@/domain/roadmap";
import { cn } from "@/lib/cn";
import { suggestReferenceLink } from "@/services/reference-link";

interface KanbanCardDialogProps {
  heading: string | null;
  initial: KanbanCardFields | null;
  onClose: () => void;
  onSubmit: (fields: KanbanCardFields) => Promise<string | null>;
}

const FIELD_CLASS = "w-full rounded-md border border-line bg-surface-2 px-3 py-2.5 text-sm text-ink placeholder:text-ink-faint";
const LABEL_CLASS = "text-sm font-semibold text-ink";

function textOrNull(data: FormData, name: string): string | null {
  const value = String(data.get(name) ?? "").trim();
  return value === "" ? null : value;
}

function readFields(data: FormData): KanbanCardFields {
  const color = textOrNull(data, "labelColor");
  return {
    title: String(data.get("title") ?? "").trim(),
    description: textOrNull(data, "description"),
    referenceUrl: textOrNull(data, "referenceUrl"),
    sectionKey: textOrNull(data, "sectionKey"),
    label: textOrNull(data, "label"),
    labelColor: (LABEL_COLORS as readonly string[]).includes(color ?? "") ? (color as LabelColor) : null,
  };
}

function syncReferenceLink(event: FormEvent<HTMLFormElement>) {
  const fields = event.currentTarget.elements;
  const title = fields.namedItem("title");
  const description = fields.namedItem("description");
  const link = fields.namedItem("referenceUrl");
  if (!(title instanceof HTMLInputElement) || !(description instanceof HTMLTextAreaElement) || !(link instanceof HTMLInputElement)) return;
  if (event.target === link) {
    link.dataset.editedByUser = "true";
    return;
  }
  if (event.target !== title && event.target !== description) return;
  if (link.dataset.editedByUser || (link.defaultValue !== "")) return;
  link.value = suggestReferenceLink(title.value, description.value);
}

function sectionOptionLabel(sectionNumber: number | null, title: string): string {
  return (sectionNumber === null ? "Final" : "Seção " + sectionNumber) + " — " + title;
}

function ColorPicker({ selected }: { selected: LabelColor | null }) {
  return (
    <fieldset className="flex flex-wrap gap-2">
      <legend className={cn(LABEL_CLASS, "mb-1.5")}>Cor da etiqueta</legend>
      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-line px-2 py-1 text-xs text-ink-soft has-[:checked]:border-ink">
        <input type="radio" name="labelColor" value="" defaultChecked={selected === null} className="sr-only" />
        Sem cor
      </label>
      {LABEL_COLORS.map((color) => (
        <label
          key={color}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-line px-2 py-1 text-xs text-ink has-[:checked]:border-ink has-[:checked]:font-bold"
        >
          <input type="radio" name="labelColor" value={color} defaultChecked={selected === color} className="sr-only" />
          <span aria-hidden className={cn("size-3.5 rounded-sm border border-black", LABEL_COLOR_STYLES[color].swatch)} />
          {LABEL_COLOR_STYLES[color].name}
        </label>
      ))}
    </fieldset>
  );
}

export function KanbanCardDialog({ heading, initial, onClose, onSubmit }: KanbanCardDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const isOpen = heading !== null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (isOpen && dialog && !dialog.open) dialog.showModal();
    if (!isOpen && dialog?.open) dialog.close();
  }, [isOpen]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = readFields(new FormData(event.currentTarget));
    startTransition(async () => {
      const failure = await onSubmit(fields);
      setError(failure);
      if (!failure) onClose();
    });
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="titulo-card-kanban"
      onClose={onClose}
      className="m-auto w-[min(92vw,36rem)] rounded-md border border-line bg-surface p-0 text-ink backdrop:bg-black/60"
    >
      {isOpen ? (
        <form key={heading + (initial?.title ?? "")} onSubmit={handleSubmit} onInput={syncReferenceLink} className="space-y-4 p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 id="titulo-card-kanban" className="text-xl font-extrabold">{heading}</h2>
            <button type="button" onClick={onClose} aria-label="Fechar" className="rounded-sm p-2 text-ink-soft hover:bg-surface-2">
              <X aria-hidden className="size-5" />
            </button>
          </div>

          <label className="block space-y-1.5">
            <span className={LABEL_CLASS}>Título</span>
            <input name="title" required maxLength={120} defaultValue={initial?.title ?? ""} className={FIELD_CLASS} />
          </label>

          <label className="block space-y-1.5">
            <span className={LABEL_CLASS}>Descrição / anotações</span>
            <textarea name="description" rows={4} maxLength={4000} defaultValue={initial?.description ?? ""} className={FIELD_CLASS} />
          </label>

          <label className="block space-y-1.5">
            <span className={LABEL_CLASS}>Link de referência</span>
            <input name="referenceUrl" type="url" placeholder="https://..." defaultValue={initial?.referenceUrl ?? ""} className={FIELD_CLASS} />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className={LABEL_CLASS}>Seção do curso</span>
              <select name="sectionKey" defaultValue={initial?.sectionKey ?? ""} className={FIELD_CLASS}>
                <option value="">Nenhuma</option>
                {ROADMAP_SECTIONS.map((section) => (
                  <option key={section.key} value={section.key}>
                    {sectionOptionLabel(section.sectionNumber, section.title)}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1.5">
              <span className={LABEL_CLASS}>Etiqueta</span>
              <input name="label" maxLength={30} placeholder="ex.: dúvida" defaultValue={initial?.label ?? ""} className={FIELD_CLASS} />
            </label>
          </div>

          <ColorPicker selected={initial?.labelColor ?? null} />

          {error ? <p role="alert" className="text-sm font-semibold text-danger">{error}</p> : null}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={onClose}>Cancelar</Button>
            <Button type="submit" icon={Save} loading={isPending}>Salvar card</Button>
          </div>
        </form>
      ) : null}
    </dialog>
  );
}
