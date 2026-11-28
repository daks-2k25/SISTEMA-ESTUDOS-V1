import { isKanbanColumnId, type KanbanBoard, type KanbanCard, type KanbanColumnId } from "@/domain/kanban";

export function findColumnOf(board: KanbanBoard, cardId: string): KanbanColumnId | null {
  const entry = Object.entries(board).find(([, cards]) => cards.some((card) => card.id === cardId));
  return entry && isKanbanColumnId(entry[0]) ? entry[0] : null;
}

function targetColumn(board: KanbanBoard, overId: string): KanbanColumnId | null {
  return isKanbanColumnId(overId) ? overId : findColumnOf(board, overId);
}

function insertionIndex(cards: KanbanCard[], overId: string): number {
  const index = cards.findIndex((card) => card.id === overId);
  return index === -1 ? cards.length : index;
}

function reorder(cards: KanbanCard[], fromIndex: number, toIndex: number): KanbanCard[] {
  const result = [...cards];
  const [moved] = result.splice(fromIndex, 1);
  result.splice(toIndex, 0, moved);
  return result;
}

export function moveCardLocally(board: KanbanBoard, activeId: string, overId: string): KanbanBoard {
  const from = findColumnOf(board, activeId);
  const to = targetColumn(board, overId);
  if (!from || !to) return board;

  const fromCards = board[from];
  const fromIndex = fromCards.findIndex((card) => card.id === activeId);

  if (from === to) {
    const toIndex = Math.min(insertionIndex(fromCards, overId), fromCards.length - 1);
    return fromIndex === toIndex ? board : { ...board, [to]: reorder(fromCards, fromIndex, toIndex) };
  }

  const moved = { ...fromCards[fromIndex], column: to };
  const toCards = [...board[to]];
  toCards.splice(insertionIndex(toCards, overId), 0, moved);
  return { ...board, [from]: fromCards.filter((card) => card.id !== activeId), [to]: toCards };
}
