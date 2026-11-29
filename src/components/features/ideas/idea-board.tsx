"use client";

import { useState } from "react";
import { createIdeaCard, deleteIdeaCard, moveIdeaCard, updateIdeaCard } from "@/actions/idea-actions";
import { DragBoard } from "@/components/features/board/drag-board";
import { IdeaCardDialog } from "@/components/features/ideas/idea-card-dialog";
import { IdeaCardView } from "@/components/features/ideas/idea-card-view";
import {
  IDEA_CATEGORIES,
  IDEA_COLUMNS,
  ideaColumnLabel,
  type IdeaBoard as Board,
  type IdeaCard,
  type IdeaCardFields,
  type IdeaCategory,
  type IdeaColumn,
} from "@/domain/idea";
import { cn } from "@/lib/cn";
import { sortIdeaBoard } from "@/services/idea-board";

type Editing = { mode: "create"; column: IdeaColumn } | { mode: "edit"; card: IdeaCard } | null;

function failureOf(result: { ok: true } | { ok: false; error: string }): string | null {
  return result.ok ? null : result.error;
}

interface CategoryFilterProps {
  selected: IdeaCategory | null;
  onSelect: (category: IdeaCategory | null) => void;
}

function CategoryFilter({ selected, onSelect }: CategoryFilterProps) {
  const options = [{ id: null, label: "Todas" }, ...IDEA_CATEGORIES];
  return (
    <div role="group" aria-label="Filtrar ideias por categoria" className="flex flex-wrap gap-2">
      {options.map((option) => {
        const active = selected === option.id;
        return (
          <button
            key={option.id ?? "todas"}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(option.id)}
            className={cn(
              "min-h-9 rounded-md border px-3 text-xs font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              active ? "border-tag bg-tag text-tag-ink" : "border-line bg-surface text-ink hover:bg-surface-2",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function IdeaBoard({ initialBoard }: { initialBoard: Board }) {
  const [editing, setEditing] = useState<Editing>(null);
  const [category, setCategory] = useState<IdeaCategory | null>(null);

  async function handleSubmit(fields: IdeaCardFields): Promise<string | null> {
    if (!editing) return null;
    const result =
      editing.mode === "create"
        ? await createIdeaCard({ column: editing.column, fields })
        : await updateIdeaCard({ ideaId: editing.card.id, fields });
    return failureOf(result);
  }

  return (
    <div className="space-y-4">
      <CategoryFilter selected={category} onSelect={setCategory} />
      <DragBoard
        dndId="ideias"
        columns={IDEA_COLUMNS}
        initialBoard={initialBoard}
        normalize={sortIdeaBoard}
        isVisible={(card) => category === null || card.category === category}
        renderContent={(card) => <IdeaCardView card={card} />}
        onRequestCreate={(column) => setEditing({ mode: "create", column })}
        onRequestEdit={(card) => setEditing({ mode: "edit", card })}
        persistDrop={async (ideaId, toColumn) => failureOf(await moveIdeaCard({ ideaId, toColumn }))}
        persistMoveTo={async (ideaId, toColumn) => failureOf(await moveIdeaCard({ ideaId, toColumn }))}
        persistDelete={async (ideaId) => failureOf(await deleteIdeaCard({ ideaId }))}
      />
      <IdeaCardDialog
        heading={editing === null ? null : editing.mode === "create" ? "Nova ideia em " + ideaColumnLabel(editing.column) : "Editar ideia"}
        initial={editing?.mode === "edit" ? editing.card : null}
        onClose={() => setEditing(null)}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
