import { IDEA_COLUMN_IDS, ideaPriorityRank, type IdeaBoard, type IdeaCard } from "@/domain/idea";

export function compareIdeas(first: IdeaCard, second: IdeaCard): number {
  return (
    ideaPriorityRank(second.priority) - ideaPriorityRank(first.priority) ||
    first.createdAt.getTime() - second.createdAt.getTime() ||
    first.id.localeCompare(second.id)
  );
}

export function sortIdeaBoard(board: IdeaBoard): IdeaBoard {
  return Object.fromEntries(
    IDEA_COLUMN_IDS.map((column) => [column, [...board[column]].sort(compareIdeas)]),
  ) as IdeaBoard;
}

export function groupIdeas(cards: IdeaCard[]): IdeaBoard {
  const board: IdeaBoard = { IDEIAS: [], AVALIANDO: [], VOU_FAZER: [], FEITO: [] };
  for (const card of cards) board[card.column].push(card);
  return sortIdeaBoard(board);
}
