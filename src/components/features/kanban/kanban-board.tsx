"use client";

import { useState } from "react";
import { createCard, deleteCard, moveCard, moveCardToColumn, updateCard } from "@/actions/kanban-actions";
import { Layers } from "lucide-react";
import { DragBoard } from "@/components/features/board/drag-board";
import { stopKeyboardDrag } from "@/components/features/board/board-card-item";
import { ErrorFlashcardDialog } from "@/components/features/kanban/error-flashcard-dialog";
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

function CreateFlashcardButton({ onClick }: { onClick: () => void }) {
  return (
    <div onKeyDown={stopKeyboardDrag}>
      <button
        type="button"
        onClick={onClick}
        className="mt-2 inline-flex min-h-9 items-center gap-1.5 rounded-sm border border-line bg-surface-2 px-2.5 text-xs font-semibold text-ink transition hover:border-highlight"
      >
        <Layers aria-hidden className="size-3.5" />
        Criar flashcard
      </button>
    </div>
  );
}

export function KanbanBoard({ initialBoard, flashcardCandidates }: { initialBoard: Board; flashcardCandidates: string[] }) {
  const [editing, setEditing] = useState<Editing>(null);
  const [flashcardCardId, setFlashcardCardId] = useState<string | null>(null);

  function afterMove(cardId: string, toColumn: KanbanColumnId, failure: string | null): string | null {
    const wasDone = initialBoard.FEITO.some((card) => card.id === cardId);
    if (!failure && toColumn === "FEITO" && !wasDone && flashcardCandidates.includes(cardId)) setFlashcardCardId(cardId);
    return failure;
  }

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
        renderFooter={(card) => (
          <>
            <KanbanCardLinks card={card} />
            {card.column === "FEITO" && flashcardCandidates.includes(card.id) ? (
              <CreateFlashcardButton onClick={() => setFlashcardCardId(card.id)} />
            ) : null}
          </>
        )}
        renderNotice={(column, count) => <InProgressNotice column={column} count={count} />}
        onRequestCreate={(column) => setEditing({ mode: "create", column })}
        onRequestEdit={(card) => setEditing({ mode: "edit", card })}
        persistDrop={async (cardId, toColumn, orderedIds) => afterMove(cardId, toColumn, failureOf(await moveCard({ cardId, toColumn, orderedIds })))}
        persistMoveTo={async (cardId, toColumn) => afterMove(cardId, toColumn, failureOf(await moveCardToColumn({ cardId, toColumn })))}
        persistDelete={async (cardId) => failureOf(await deleteCard({ cardId }))}
      />
      <ErrorFlashcardDialog cardId={flashcardCardId} onClose={() => setFlashcardCardId(null)} />
      <KanbanCardDialog
        heading={editing === null ? null : editing.mode === "create" ? "Novo card em " + columnLabelOf(editing.column) : "Editar card"}
        initial={editing?.mode === "edit" ? editing.card : null}
        onClose={() => setEditing(null)}
        onSubmit={handleSubmit}
      />
    </>
  );
}
