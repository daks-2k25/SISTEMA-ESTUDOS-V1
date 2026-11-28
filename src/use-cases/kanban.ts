import { InvalidInputError, NotFoundError } from "@/domain/errors";
import {
  type KanbanBoard,
  type KanbanCard,
  type KanbanCardFields,
  type KanbanColumnId,
} from "@/domain/kanban";
import type { KanbanCardRepository } from "@/repositories/kanban-card-repository";

export interface MoveCardInput {
  cardId: string;
  toColumn: KanbanColumnId;
  orderedIds: string[];
}

function emptyBoard(): KanbanBoard {
  return { PARA_ESTUDAR: [], ESTUDANDO: [], PESQUISADO: [], FEITO: [] };
}

export async function getKanbanBoard(repository: KanbanCardRepository): Promise<KanbanBoard> {
  const board = emptyBoard();
  const cards = await repository.findAll();
  for (const card of [...cards].sort((first, second) => first.position - second.position)) {
    board[card.column].push(card);
  }
  return board;
}

async function requireCard(repository: KanbanCardRepository, cardId: string): Promise<KanbanCard> {
  const card = await repository.findById(cardId);
  if (!card) throw new NotFoundError("Card");
  return card;
}

export async function createKanbanCard(
  repository: KanbanCardRepository,
  fields: KanbanCardFields,
  column: KanbanColumnId,
): Promise<KanbanCard> {
  const position = await repository.countInColumn(column);
  return repository.create(fields, column, position);
}

export async function updateKanbanCard(
  repository: KanbanCardRepository,
  cardId: string,
  fields: KanbanCardFields,
): Promise<KanbanCard> {
  await requireCard(repository, cardId);
  return repository.update(cardId, fields);
}

export async function deleteKanbanCard(repository: KanbanCardRepository, cardId: string): Promise<void> {
  const card = await requireCard(repository, cardId);
  await repository.delete(card.id);
  const remaining = (await getKanbanBoard(repository))[card.column];
  await repository.placeInColumn(card.column, remaining.map((item) => item.id));
}

export async function moveKanbanCard(repository: KanbanCardRepository, input: MoveCardInput): Promise<void> {
  if (!input.orderedIds.includes(input.cardId)) {
    throw new InvalidInputError("A nova ordem precisa incluir o card movido");
  }
  const card = await requireCard(repository, input.cardId);
  const board = await getKanbanBoard(repository);
  const knownIds = new Set([...board[input.toColumn], card].map((item) => item.id));
  if (input.orderedIds.some((id) => !knownIds.has(id)) || input.orderedIds.length !== knownIds.size) {
    throw new InvalidInputError("A ordem enviada não corresponde aos cards da coluna. Recarregue a página.");
  }

  await repository.placeInColumn(input.toColumn, input.orderedIds);
  if (card.column !== input.toColumn) {
    const origin = board[card.column].filter((item) => item.id !== card.id);
    await repository.placeInColumn(card.column, origin.map((item) => item.id));
  }
}
