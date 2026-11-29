export interface BoardCard<Column extends string> {
  id: string;
  column: Column;
}

export type BoardState<Column extends string, Card extends BoardCard<Column>> = Record<Column, Card[]>;

function columnsOf<Column extends string, Card extends BoardCard<Column>>(board: BoardState<Column, Card>): Column[] {
  return Object.keys(board) as Column[];
}

export function findColumnOf<Column extends string, Card extends BoardCard<Column>>(
  board: BoardState<Column, Card>,
  cardId: string,
): Column | null {
  return columnsOf(board).find((column) => board[column].some((card) => card.id === cardId)) ?? null;
}

function targetColumn<Column extends string, Card extends BoardCard<Column>>(
  board: BoardState<Column, Card>,
  overId: string,
): Column | null {
  return columnsOf(board).find((column) => column === overId) ?? findColumnOf(board, overId);
}

function insertionIndex<Card extends { id: string }>(cards: Card[], overId: string): number {
  const index = cards.findIndex((card) => card.id === overId);
  return index === -1 ? cards.length : index;
}

function reorder<Card>(cards: Card[], fromIndex: number, toIndex: number): Card[] {
  const result = [...cards];
  const [moved] = result.splice(fromIndex, 1);
  result.splice(toIndex, 0, moved);
  return result;
}

export function moveCardLocally<Column extends string, Card extends BoardCard<Column>>(
  board: BoardState<Column, Card>,
  activeId: string,
  overId: string,
): BoardState<Column, Card> {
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

export function moveCardToColumnLocally<Column extends string, Card extends BoardCard<Column>>(
  board: BoardState<Column, Card>,
  cardId: string,
  toColumn: NoInfer<Column>,
): BoardState<Column, Card> {
  const from = findColumnOf(board, cardId);
  if (!from || from === toColumn) return board;
  const card = board[from].find((item) => item.id === cardId);
  if (!card) return board;
  return {
    ...board,
    [from]: board[from].filter((item) => item.id !== cardId),
    [toColumn]: [...board[toColumn], { ...card, column: toColumn }],
  };
}
