"use client";

import { useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ExternalLink, Layers3, Pencil, Trash2 } from "lucide-react";
import { LABEL_COLOR_STYLES } from "@/components/features/kanban/label-colors";
import type { KanbanCard } from "@/domain/kanban";
import { cn } from "@/lib/cn";
import { roadmapAnchor } from "@/services/roadmap-progress";

interface KanbanCardItemProps {
  card: KanbanCard;
  onEdit: (card: KanbanCard) => void;
  onDelete: (card: KanbanCard) => void;
}

const ICON_BUTTON =
  "inline-flex size-8 items-center justify-center rounded-sm text-ink-faint transition hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent";

function stopKeyboardDrag(event: KeyboardEvent<HTMLElement>): void {
  event.stopPropagation();
}

function sectionName(sectionKey: string): string {
  return sectionKey === "final" ? "Final" : "Seção " + sectionKey;
}

export function KanbanCardView({ card }: { card: KanbanCard }) {
  return (
    <>
      {card.label ? (
        <span
          className={cn(
            "mb-2 inline-flex rounded-sm px-2 py-0.5 font-mono text-[11px] font-bold tracking-wider text-black uppercase",
            card.labelColor ? LABEL_COLOR_STYLES[card.labelColor].swatch : "bg-surface-2",
          )}
        >
          {card.label}
        </span>
      ) : null}
      <p className="font-semibold break-words text-ink">{card.title}</p>
      {card.description ? (
        <p className="mt-1 line-clamp-3 text-sm whitespace-pre-line text-ink-soft">{card.description}</p>
      ) : null}
    </>
  );
}

function CardLinks({ card }: { card: KanbanCard }) {
  if (!card.sectionKey && !card.referenceUrl) return null;
  return (
    <div onKeyDown={stopKeyboardDrag} className="mt-2 flex flex-wrap items-center gap-3 text-xs font-semibold">
      {card.sectionKey ? (
        <Link href={"/roadmap#" + roadmapAnchor(card.sectionKey)} className="inline-flex items-center gap-1 text-accent-ink hover:underline">
          <Layers3 aria-hidden className="size-3.5" />
          {sectionName(card.sectionKey)}
        </Link>
      ) : null}
      {card.referenceUrl ? (
        <a href={card.referenceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-accent-ink hover:underline">
          <ExternalLink aria-hidden className="size-3.5" />
          Referência
        </a>
      ) : null}
    </div>
  );
}

function DeleteConfirmation({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
  return (
    <div role="alert" onKeyDown={stopKeyboardDrag} className="mt-3 flex items-center justify-between gap-2 rounded-sm border border-danger/40 bg-danger/10 px-2 py-1.5 text-xs">
      <span className="font-semibold text-danger">Remover este card?</span>
      <span className="flex gap-1">
        <button type="button" onClick={onConfirm} className="rounded-sm bg-danger px-2 py-1 font-bold text-white">
          Remover
        </button>
        <button type="button" onClick={onCancel} className="rounded-sm px-2 py-1 font-semibold text-ink-soft hover:bg-surface-2">
          Cancelar
        </button>
      </span>
    </div>
  );
}

export function KanbanCardItem({ card, onEdit, onDelete }: KanbanCardItemProps) {
  const [confirming, setConfirming] = useState(false);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: card.id });

  return (
    <article
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      {...attributes}
      {...listeners}
      aria-roledescription="card arrastável"
      className={cn(
        "cursor-grab touch-manipulation rounded-md border border-line bg-surface p-3 shadow-sm focus-visible:outline-2 focus-visible:outline-accent active:cursor-grabbing",
        isDragging && "opacity-40",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <KanbanCardView card={card} />
        </div>
        <div onKeyDown={stopKeyboardDrag} className="flex shrink-0 gap-0.5">
          <button type="button" aria-label={"Editar " + card.title} onClick={() => onEdit(card)} className={ICON_BUTTON}>
            <Pencil aria-hidden className="size-4" />
          </button>
          <button type="button" aria-label={"Remover " + card.title} onClick={() => setConfirming(true)} className={ICON_BUTTON}>
            <Trash2 aria-hidden className="size-4" />
          </button>
        </div>
      </div>
      <CardLinks card={card} />
      {confirming ? <DeleteConfirmation onConfirm={() => onDelete(card)} onCancel={() => setConfirming(false)} /> : null}
    </article>
  );
}
