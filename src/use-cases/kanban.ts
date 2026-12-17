import { InvalidInputError, NotFoundError } from "@/domain/errors";
import {
  KANBAN_COLUMNS,
  KANBAN_COLUMN_IDS,
  type KanbanBoard,
  type KanbanColumnOption,
  type KanbanCard,
  type KanbanCardFields,
  type KanbanCardLink,
  type KanbanColumnId,
} from "@/domain/kanban";
import type { KanbanCardRepository } from "@/repositories/kanban-card-repository";
import type { StudyDayRepository } from "@/repositories/study-day-repository";

export interface MoveCardInput {
  cardId: string;
  toColumn: KanbanColumnId;
  orderedIds: string[];
}

export interface NoteCardInput {
  studyDayId: string;
  title: string;
  detail: string | null;
  column: KanbanColumnId;
}

export interface NoteCardRepositories {
  kanbanCards: KanbanCardRepository;
  studyDays: StudyDayRepository;
}

export async function getKanbanBoard(
  repository: KanbanCardRepository,
  columns: readonly KanbanColumnOption[] = KANBAN_COLUMNS,
): Promise<KanbanBoard> {
  const board: KanbanBoard = Object.fromEntries([...KANBAN_COLUMNS, ...columns].map((column) => [column.id, []]));
  const cards = await repository.findAll();
  for (const card of [...cards].sort((first, second) => first.position - second.position)) {
    (board[card.column] ??= []).push(card);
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
  link?: KanbanCardLink,
): Promise<KanbanCard> {
  const position = await repository.countInColumn(column);
  return repository.create(fields, column, position, link);
}

export async function createKanbanCardFromNote(
  repositories: NoteCardRepositories,
  input: NoteCardInput,
): Promise<KanbanCard> {
  const studyDay = await repositories.studyDays.findById(input.studyDayId);
  if (!studyDay) throw new NotFoundError("Dia de estudo");

  const position = await repositories.kanbanCards.countInColumn(input.column);
  const fields: KanbanCardFields = {
    title: input.title,
    description: input.detail,
    referenceUrl: null,
    sectionKey: null,
    label: null,
    labelColor: null,
  };
  return repositories.kanbanCards.create(fields, input.column, position, {
    studyDayId: studyDay.id,
    sourceLesson: studyDay.courseLesson,
  });
}

function columnOrder(card: KanbanCard): number {
  const ids: readonly string[] = KANBAN_COLUMN_IDS;
  const index = ids.indexOf(card.column);
  return index === -1 ? ids.indexOf("FEITO") - 0.5 : index;
}

export async function listKanbanCardsForStudyDay(
  repository: KanbanCardRepository,
  studyDayId: string,
): Promise<KanbanCard[]> {
  const cards = await repository.findByStudyDayId(studyDayId);
  return cards.sort((first, second) => columnOrder(first) - columnOrder(second) || first.position - second.position);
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
  const remaining = (await getKanbanBoard(repository))[card.column] ?? [];
  await repository.placeInColumn(card.column, remaining.map((item) => item.id));
}

export async function moveKanbanCard(repository: KanbanCardRepository, input: MoveCardInput): Promise<void> {
  if (!input.orderedIds.includes(input.cardId)) {
    throw new InvalidInputError("A nova ordem precisa incluir o card movido");
  }
  const card = await requireCard(repository, input.cardId);
  const board = await getKanbanBoard(repository);
  const knownIds = new Set([...(board[input.toColumn] ?? []), card].map((item) => item.id));
  if (input.orderedIds.some((id) => !knownIds.has(id)) || input.orderedIds.length !== knownIds.size) {
    throw new InvalidInputError("A ordem enviada não corresponde aos cards da coluna. Recarregue a página.");
  }

  await repository.placeInColumn(input.toColumn, input.orderedIds);
  if (card.column !== input.toColumn) {
    const origin = board[card.column].filter((item) => item.id !== card.id);
    await repository.placeInColumn(card.column, origin.map((item) => item.id));
  }
}

export async function moveKanbanCardToColumn(
  repository: KanbanCardRepository,
  cardId: string,
  toColumn: KanbanColumnId,
): Promise<void> {
  const card = await requireCard(repository, cardId);
  if (card.column === toColumn) return;

  const board = await getKanbanBoard(repository);
  await repository.placeInColumn(toColumn, [...(board[toColumn] ?? []), card].map((item) => item.id));
  const origin = board[card.column].filter((item) => item.id !== card.id);
  await repository.placeInColumn(card.column, origin.map((item) => item.id));
}
