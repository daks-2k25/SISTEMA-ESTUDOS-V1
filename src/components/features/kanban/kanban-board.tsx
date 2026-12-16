"use client";

import { useState } from "react";
import { createCard, deleteCard, moveCard, moveCardToColumn, updateCard } from "@/actions/kanban-actions";
import { Columns3, Layers, Pencil, Plus } from "lucide-react";
import { KanbanColumnDialog, type ColumnEditing } from "@/components/features/kanban/kanban-column-dialog";
import { Button } from "@/components/ui/button";
import { DragBoard } from "@/components/features/board/drag-board";
import { stopKeyboardDrag } from "@/components/features/board/board-card-item";
import { ErrorFlashcardDialog } from "@/components/features/kanban/error-flashcard-dialog";
import { KanbanCardDialog } from "@/components/features/kanban/kanban-card-dialog";
import { KanbanCardLinks, KanbanCardView } from "@/components/features/kanban/kanban-card-item";
import {
  FALLBACK_COLUMN_ID,
  columnLabelOf,
  hasTooManyInProgress,
  isFixedColumnId,
  type KanbanColumnOption,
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

function EditColumnButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={"Editar coluna " + label}
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-sm border border-line text-ink-soft transition hover:border-highlight hover:text-ink"
    >
      <Pencil aria-hidden className="size-3.5" />
    </button>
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

interface KanbanBoardProps {
  columns: KanbanColumnOption[];
  initialBoard: Board;
  flashcardCandidates: string[];
}

export function KanbanBoard({ columns, initialBoard, flashcardCandidates }: KanbanBoardProps) {
  const [editing, setEditing] = useState<Editing>(null);
  const [columnEditing, setColumnEditing] = useState<ColumnEditing>(null);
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
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="secondary" icon={Columns3} onClick={() => setColumnEditing({ mode: "create" })}>
          Nova coluna
        </Button>
        <Button icon={Plus} onClick={() => setEditing({ mode: "create", column: FALLBACK_COLUMN_ID })}>
          Novo card
        </Button>
      </div>
      <DragBoard
        dndId="kanban"
        columns={columns}
        renderColumnActions={(column) =>
          isFixedColumnId(column.id) ? null : (
            <EditColumnButton label={column.label} onClick={() => setColumnEditing({ mode: "edit", column })} />
          )
        }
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
      <KanbanColumnDialog editing={columnEditing} onClose={() => setColumnEditing(null)} />
      <ErrorFlashcardDialog cardId={flashcardCardId} onClose={() => setFlashcardCardId(null)} />
      <KanbanCardDialog
        heading={editing === null ? null : editing.mode === "create" ? "Novo card em " + columnLabelOf(editing.column, columns) : "Editar card"}
        initial={editing?.mode === "edit" ? editing.card : null}
        onClose={() => setEditing(null)}
        onSubmit={handleSubmit}
      />
    </>
  );
}
