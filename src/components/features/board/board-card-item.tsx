"use client";

import { useState, type KeyboardEvent, type ReactNode } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Pencil, Trash2 } from "lucide-react";
import { MoveToColumnSelect, type BoardColumnOption } from "@/components/features/board/move-to-column-select";
import { cn } from "@/lib/cn";

export interface TitledBoardCard<Column extends string> {
  id: string;
  column: Column;
  title: string;
}

interface BoardCardItemProps<Column extends string, Card extends TitledBoardCard<Column>> {
  card: Card;
  columns: readonly BoardColumnOption<Column>[];
  content: ReactNode;
  footer?: ReactNode;
  onEdit: (card: Card) => void;
  onDelete: (card: Card) => void;
  onMove: (card: Card, column: Column) => void;
}

const ICON_BUTTON =
  "inline-flex size-8 items-center justify-center rounded-sm text-ink-faint transition hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent";

export function stopKeyboardDrag(event: KeyboardEvent<HTMLElement>): void {
  event.stopPropagation();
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

export function BoardCardItem<Column extends string, Card extends TitledBoardCard<Column>>({
  card,
  columns,
  content,
  footer,
  onEdit,
  onDelete,
  onMove,
}: BoardCardItemProps<Column, Card>) {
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
        <div className="min-w-0 flex-1">{content}</div>
        <div onKeyDown={stopKeyboardDrag} className="flex shrink-0 gap-0.5">
          <button type="button" aria-label={"Editar " + card.title} onClick={() => onEdit(card)} className={ICON_BUTTON}>
            <Pencil aria-hidden className="size-4" />
          </button>
          <button type="button" aria-label={"Remover " + card.title} onClick={() => setConfirming(true)} className={ICON_BUTTON}>
            <Trash2 aria-hidden className="size-4" />
          </button>
        </div>
      </div>
      {footer}
      <div onKeyDown={stopKeyboardDrag} onPointerDown={(event) => event.stopPropagation()} className="mt-2">
        <MoveToColumnSelect
          cardTitle={card.title}
          columns={columns}
          current={card.column}
          onMove={(column) => onMove(card, column)}
        />
      </div>
      {confirming ? <DeleteConfirmation onConfirm={() => onDelete(card)} onCancel={() => setConfirming(false)} /> : null}
    </article>
  );
}
