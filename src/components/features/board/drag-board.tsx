"use client";

import { useState, useTransition, type ReactNode } from "react";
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
import { BoardCardItem, type TitledBoardCard } from "@/components/features/board/board-card-item";
import { BoardColumn } from "@/components/features/board/board-column";
import type { BoardColumnOption } from "@/components/features/board/move-to-column-select";
import {
  findColumnOf,
  moveCardLocally,
  moveCardToColumnLocally,
  type BoardState,
} from "@/services/kanban-board";

type Failure = string | null;

export interface DragBoardProps<Column extends string, Card extends TitledBoardCard<Column>> {
  dndId: string;
  columns: readonly BoardColumnOption<Column>[];
  initialBoard: BoardState<Column, Card>;
  renderContent: (card: Card) => ReactNode;
  renderFooter?: (card: Card) => ReactNode;
  renderNotice?: (column: Column, count: number) => ReactNode;
  renderColumnActions?: (column: BoardColumnOption<Column>) => ReactNode;
  isVisible?: (card: Card) => boolean;
  normalize?: (board: BoardState<Column, Card>) => BoardState<Column, Card>;
  onRequestCreate: (column: Column) => void;
  onRequestEdit: (card: Card) => void;
  persistDrop: (cardId: string, toColumn: Column, orderedIds: string[]) => Promise<Failure>;
  persistMoveTo: (cardId: string, toColumn: Column) => Promise<Failure>;
  persistDelete: (cardId: string) => Promise<Failure>;
}

const SCREEN_READER_INSTRUCTIONS = {
  draggable: "Para mover um card, aperte espaço, use as setas e aperte espaço de novo para soltar. Esc cancela.",
};

function useBoardSensors() {
  return useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
}

function buildAnnouncements<Column extends string, Card extends TitledBoardCard<Column>>(
  board: BoardState<Column, Card>,
  columns: readonly BoardColumnOption<Column>[],
): Announcements {
  const cards = Object.values<Card[]>(board).flat();
  const titleOf = (id: string | number) => cards.find((card) => card.id === String(id))?.title ?? "card";
  const columnLabel = (id: string | number) => {
    const column = columns.find((item) => item.id === String(id))?.id ?? findColumnOf(board, String(id));
    return columns.find((item) => item.id === column)?.label ?? String(id);
  };
  return {
    onDragStart: ({ active }) => "Pegou o card " + titleOf(active.id) + ".",
    onDragOver: ({ active, over }) => (over ? titleOf(active.id) + " está sobre " + columnLabel(over.id) + "." : ""),
    onDragEnd: ({ active, over }) => (over ? titleOf(active.id) + " solto em " + columnLabel(over.id) + "." : "Card solto."),
    onDragCancel: ({ active }) => "Movimento de " + titleOf(active.id) + " cancelado.",
  };
}

export function DragBoard<Column extends string, Card extends TitledBoardCard<Column>>(props: DragBoardProps<Column, Card>) {
  const { columns, initialBoard, renderContent, renderFooter, renderNotice, isVisible, onRequestCreate, onRequestEdit } = props;
  const normalize = props.normalize ?? ((board: BoardState<Column, Card>) => board);
  const router = useRouter();
  const sensors = useBoardSensors();
  const [source, setSource] = useState(initialBoard);
  const [board, setBoard] = useState(initialBoard);
  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  if (initialBoard !== source) {
    setSource(initialBoard);
    setBoard(initialBoard);
  }

  function persist(action: () => Promise<Failure>, refreshOnFailure: boolean) {
    startTransition(async () => {
      const failure = await action();
      setError(failure);
      if (failure && refreshOnFailure) router.refresh();
    });
  }

  function handleDragStart({ active }: DragStartEvent) {
    setActiveCard(Object.values<Card[]>(board).flat().find((card) => card.id === String(active.id)) ?? null);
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
    setBoard(normalize(next));
    persist(() => props.persistDrop(cardId, column, next[column].map((card) => card.id)), true);
  }

  function handleMoveTo(card: Card, column: Column) {
    setBoard(normalize(moveCardToColumnLocally(board, card.id, column)));
    persist(() => props.persistMoveTo(card.id, column), true);
  }

  function handleDelete(card: Card) {
    persist(() => props.persistDelete(card.id), false);
  }

  const visible = (card: Card) => (isVisible ? isVisible(card) : true);

  return (
    <>
      {error ? <p role="alert" className="text-sm font-semibold text-danger">{error}</p> : null}
      <DndContext
        id={props.dndId}
        sensors={sensors}
        collisionDetection={closestCorners}
        accessibility={{ announcements: buildAnnouncements(board, columns), screenReaderInstructions: SCREEN_READER_INSTRUCTIONS }}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveCard(null)}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {columns.map((column) => {
            const cards = (board[column.id] ?? []).filter(visible);
            return (
              <BoardColumn
                key={column.id}
                columnId={column.id}
                label={column.label}
                count={cards.length}
                cardIds={cards.map((card) => card.id)}
                notice={renderNotice?.(column.id, cards.length)}
                actions={props.renderColumnActions?.(column)}
                onCreate={() => onRequestCreate(column.id)}
              >
                {cards.map((card) => (
                  <BoardCardItem
                    key={card.id}
                    card={card}
                    columns={columns}
                    content={renderContent(card)}
                    footer={renderFooter?.(card)}
                    onEdit={onRequestEdit}
                    onDelete={handleDelete}
                    onMove={handleMoveTo}
                  />
                ))}
              </BoardColumn>
            );
          })}
        </div>
        <DragOverlay>
          {activeCard ? (
            <div className="rotate-2 rounded-md border-2 border-accent bg-surface p-3 shadow-xl">{renderContent(activeCard)}</div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </>
  );
}
