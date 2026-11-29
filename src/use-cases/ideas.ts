import { NotFoundError } from "@/domain/errors";
import type { IdeaBoard, IdeaCard, IdeaCardFields, IdeaColumn } from "@/domain/idea";
import type { IdeaCardRepository } from "@/repositories/idea-card-repository";
import { groupIdeas } from "@/services/idea-board";

async function requireIdea(repository: IdeaCardRepository, id: string): Promise<IdeaCard> {
  const card = await repository.findById(id);
  if (!card) throw new NotFoundError("Ideia");
  return card;
}

export async function getIdeaBoard(repository: IdeaCardRepository): Promise<IdeaBoard> {
  return groupIdeas(await repository.findAll());
}

export async function createIdea(
  repository: IdeaCardRepository,
  fields: IdeaCardFields,
  column: IdeaColumn,
): Promise<IdeaCard> {
  return repository.create(fields, column, await repository.countInColumn(column));
}

export async function updateIdea(repository: IdeaCardRepository, id: string, fields: IdeaCardFields): Promise<IdeaCard> {
  await requireIdea(repository, id);
  return repository.update(id, fields);
}

export async function moveIdea(repository: IdeaCardRepository, id: string, toColumn: IdeaColumn): Promise<IdeaCard> {
  const card = await requireIdea(repository, id);
  if (card.column === toColumn) return card;
  return repository.move(id, toColumn, await repository.countInColumn(toColumn));
}

export async function deleteIdea(repository: IdeaCardRepository, id: string): Promise<void> {
  await requireIdea(repository, id);
  await repository.delete(id);
}
