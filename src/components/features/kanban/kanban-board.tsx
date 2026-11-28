"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCorners,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { createCard, deleteCard, moveCard, updateCard } from "@/actions/kanban-actions";
import { KanbanCardDialog } from "@/components/features/kanban/kanban-card-dialog";
import { KanbanCardView } from "@/components/features/kanban/kanban-card-item";
import { KanbanColumn } from "@/components/features/kanban/kanban-column";
import {
  KANBAN_COLUMNS,
  type KanbanBoard as Board,
  type KanbanCard,
  type KanbanCardFields,
  type KanbanColumnId,
} from "@/domain/kanban";
import { findColumnOf, moveCardLocally } from "@/services/kanban-board";

type Editing = { mode: "create"; column: KanbanColumnId } | { mode: "edit"; card: KanbanCard } | null;

const COLUMN_LABELS = Object.fromEntries(KANBAN_COLUMNS.map((column) => [column.id, column.label]));

function columnLabelOf(board: Board, id: string): string {
  const column = findColumnOf(board, id) ?? id;
  return COLUMN_LABELS[column] ?? column;
}

function useBoardSensors() {
  return useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
}

function buildAnnouncements(board: Board): Announcements {
  const titleOf = (id: string | number) =>
    Object.values(board).flat().find((card) => card.id === String(id))?.title ?? "card";
  return {
    onDragStart: ({ active }) => "Pegou o card " + titleOf(active.id) + ".",
    onDragOver: ({ active, over }) => (over ? titleOf(active.id) + " está sobre " + columnLabelOf(board, String(over.id)) + "." : ""),
    onDragEnd: ({ active, over }) => (over ? titleOf(active.id) + " solto em " + columnLabelOf(board, String(over.id)) + "." : "Card solto."),
    onDragCancel: ({ active }) => "Movimento de " + titleOf(active.id) + " cancelado.",
  };
}

const SCREEN_READER_INSTRUCTIONS = {
  draggable: "Para mover um card, aperte espaço, use as setas e aperte espaço de novo para soltar. Esc cancela.",
};

export function KanbanBoard({ initialBoard }: { initialBoard: Board }) {
  const router = useRouter();
  const sensors = useBoardSensors();
  const [source, setSource] = useState(initialBoard);
  const [board, setBoard] = useState(initialBoard);
  const [activeCard, setActiveCard] = useState<KanbanCard | null>(null);
  const [editing, setEditing] = useState<Editing>(null);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  if (initialBoard !== source) {
    setSource(initialBoard);
    setBoard(initialBoard);
  }

  function handleDragStart({ active }: DragStartEvent) {
    setActiveCard(Object.values(board).flat().find((card) => card.id === String(active.id)) ?? null);
  }

  function handleDragOver({ active, over }: DragOverEvent) {
    if (!over) return;
    const from = findColumnOf(board, String(active.id));
    const to = findColumnOf(board, String(over.id)) ?? over.id;
    if (from && from !== to) setBoard(moveCardLocally(board, String(active.id), String(over.id)));
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    setActiveCard(null);
    if (!over) return;
    const cardId = String(active.id);
    const next = moveCardLocally(board, cardId, String(over.id));
    const column = findColumnOf(next, cardId);
    if (!column) return;
    setBoard(next);
    startTransition(async () => {
      const result = await moveCard({ cardId, toColumn: column, orderedIds: next[column].map((card) => card.id) });
      if (!result.ok) {
        setError(result.error);
        router.refresh();
      }
    });
  }

  function handleDelete(card: KanbanCard) {
    startTransition(async () => {
      const result = await deleteCard({ cardId: card.id });
      setError(result.ok ? null : result.error);
    });
  }

  async function handleSubmit(fields: KanbanCardFields): Promise<string | null> {
    if (!editing) return null;
    const result =
      editing.mode === "create"
        ? await createCard({ column: editing.column, fields })
        : await updateCard({ cardId: editing.card.id, fields });
    return result.ok ? null : result.error;
  }

  return (
    <>
      {error ? <p role="alert" className="text-sm font-semibold text-danger">{error}</p> : null}
      <DndContext
        id="kanban"
        sensors={sensors}
        collisionDetection={closestCorners}
        accessibility={{ announcements: buildAnnouncements(board), screenReaderInstructions: SCREEN_READER_INSTRUCTIONS }}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveCard(null)}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {KANBAN_COLUMNS.map((column) => (
            <KanbanColumn
              key={column.id}
              columnId={column.id}
              label={column.label}
              cards={board[column.id]}
              onCreate={(columnId) => setEditing({ mode: "create", column: columnId })}
              onEdit={(card) => setEditing({ mode: "edit", card })}
              onDelete={handleDelete}
            />
          ))}
        </div>
        <DragOverlay>
          {activeCard ? (
            <div className="rotate-2 rounded-md border-2 border-accent bg-surface p-3 shadow-xl">
              <KanbanCardView card={activeCard} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
      <KanbanCardDialog
        heading={editing === null ? null : editing.mode === "create" ? "Novo card em " + COLUMN_LABELS[editing.column] : "Editar card"}
        initial={editing?.mode === "edit" ? editing.card : null}
        onClose={() => setEditing(null)}
        onSubmit={handleSubmit}
      />
    </>
  );
}
