"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Plus } from "lucide-react";
import { KanbanCardItem } from "@/components/features/kanban/kanban-card-item";
import type { KanbanCard, KanbanColumnId } from "@/domain/kanban";
import { cn } from "@/lib/cn";

interface KanbanColumnProps {
  columnId: KanbanColumnId;
  label: string;
  cards: KanbanCard[];
  onCreate: (column: KanbanColumnId) => void;
  onEdit: (card: KanbanCard) => void;
  onDelete: (card: KanbanCard) => void;
}

export function KanbanColumn({ columnId, label, cards, onCreate, onEdit, onDelete }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: columnId });

  return (
    <section
      aria-label={"Coluna " + label}
      className={cn(
        "hud-corners flex min-h-72 flex-col rounded-md border border-line bg-surface-2 p-3 transition",
        isOver && "border-accent",
      )}
    >
      <header className="mb-3 flex items-center justify-between gap-2">
        <h2 className="hud-label font-mono text-xs font-bold tracking-[0.14em] text-ink uppercase">
          {label} <span className="text-ink-faint">({cards.length})</span>
        </h2>
        <button
          type="button"
          onClick={() => onCreate(columnId)}
          aria-label={"Novo card em " + label}
          className="inline-flex size-8 items-center justify-center rounded-sm bg-accent text-on-accent transition hover:brightness-110"
        >
          <Plus aria-hidden className="size-4" />
        </button>
      </header>
      <SortableContext items={cards.map((card) => card.id)} strategy={verticalListSortingStrategy}>
        <div ref={setNodeRef} className="flex flex-1 flex-col gap-2">
          {cards.map((card) => (
            <KanbanCardItem key={card.id} card={card} onEdit={onEdit} onDelete={onDelete} />
          ))}
          {cards.length === 0 ? (
            <p className="flex flex-1 items-center justify-center rounded-md border border-dashed border-line p-4 text-center text-sm text-ink-faint">
              Solte um card aqui
            </p>
          ) : null}
        </div>
      </SortableContext>
    </section>
  );
}
