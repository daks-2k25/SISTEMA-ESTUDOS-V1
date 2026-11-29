"use client";

import { useState } from "react";
import { createCard, deleteCard, moveCard, moveCardToColumn, updateCard } from "@/actions/kanban-actions";
import { DragBoard } from "@/components/features/board/drag-board";
import { KanbanCardDialog } from "@/components/features/kanban/kanban-card-dialog";
import { KanbanCardLinks, KanbanCardView } from "@/components/features/kanban/kanban-card-item";
import {
  KANBAN_COLUMNS,
  columnLabelOf,
  hasTooManyInProgress,
  type KanbanBoard as Board,
  type KanbanCard,
  type KanbanCardFields,
  type KanbanColumnId,
} from "@/domain/kanban";

type Editing = { mode: "create"; column: KanbanColumnId } | { mode: "edit"; card: KanbanCard } | null;

function failureOf(result: { ok: true } | { ok: false; error: string }): string | null {
  return result.ok ? null : result.error;
}

function InProgressNotice({ column, count }: { column: KanbanColumnId; count: number }) {
  if (!hasTooManyInProgress(column, count)) return null;
  return (
    <p role="status" className="mb-3 rounded-sm border border-warning/40 bg-warning/10 px-2 py-1.5 text-xs font-semibold text-warning">
      Muitos cards em andamento: termine um antes de puxar outro
    </p>
  );
}

export function KanbanBoard({ initialBoard }: { initialBoard: Board }) {
  const [editing, setEditing] = useState<Editing>(null);

  async function handleSubmit(fields: KanbanCardFields): Promise<string | null> {
    if (!editing) return null;
    const result =
      editing.mode === "create"
        ? await createCard({ column: editing.column, fields })
        : await updateCard({ cardId: editing.card.id, fields });
    return failureOf(result);
  }

  return (
    <>
      <DragBoard
        dndId="kanban"
        columns={KANBAN_COLUMNS}
        initialBoard={initialBoard}
        renderContent={(card) => <KanbanCardView card={card} />}
        renderFooter={(card) => <KanbanCardLinks card={card} />}
        renderNotice={(column, count) => <InProgressNotice column={column} count={count} />}
        onRequestCreate={(column) => setEditing({ mode: "create", column })}
        onRequestEdit={(card) => setEditing({ mode: "edit", card })}
        persistDrop={async (cardId, toColumn, orderedIds) => failureOf(await moveCard({ cardId, toColumn, orderedIds }))}
        persistMoveTo={async (cardId, toColumn) => failureOf(await moveCardToColumn({ cardId, toColumn }))}
        persistDelete={async (cardId) => failureOf(await deleteCard({ cardId }))}
      />
      <KanbanCardDialog
        heading={editing === null ? null : editing.mode === "create" ? "Novo card em " + columnLabelOf(editing.column) : "Editar card"}
        initial={editing?.mode === "edit" ? editing.card : null}
        onClose={() => setEditing(null)}
        onSubmit={handleSubmit}
      />
    </>
  );
}
