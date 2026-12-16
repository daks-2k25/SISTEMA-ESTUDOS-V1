"use client";

import type { ReactNode } from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Plus } from "lucide-react";
import { cn } from "@/lib/cn";

interface BoardColumnProps {
  columnId: string;
  label: string;
  count: number;
  cardIds: string[];
  notice?: ReactNode;
  actions?: ReactNode;
  onCreate: () => void;
  children: ReactNode;
}

export function BoardColumn({ columnId, label, count, cardIds, notice, actions, onCreate, children }: BoardColumnProps) {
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
        <h3 className="hud-label min-w-0 flex-1 break-words font-mono text-xs font-bold tracking-[0.14em] text-ink uppercase">
          {label} <span className="text-ink-faint">({count})</span>
        </h3>
        {actions}
        <button
          type="button"
          onClick={onCreate}
          aria-label={"Novo card em " + label}
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-sm bg-accent text-on-accent transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Plus aria-hidden className="size-4" />
        </button>
      </header>
      {notice}
      <SortableContext items={cardIds} strategy={verticalListSortingStrategy}>
        <div ref={setNodeRef} className="flex flex-1 flex-col gap-2">
          {children}
          {cardIds.length === 0 ? (
            <p className="flex flex-1 items-center justify-center rounded-md border border-dashed border-line p-4 text-center text-sm text-ink-faint">
              Solte um card aqui
            </p>
          ) : null}
        </div>
      </SortableContext>
    </section>
  );
}
