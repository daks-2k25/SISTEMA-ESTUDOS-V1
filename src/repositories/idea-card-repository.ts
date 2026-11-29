import type { IdeaCard, IdeaCardFields, IdeaColumn } from "@/domain/idea";

export interface IdeaCardRepository {
  findAll(): Promise<IdeaCard[]>;
  findById(id: string): Promise<IdeaCard | null>;
  countInColumn(column: IdeaColumn): Promise<number>;
  create(fields: IdeaCardFields, column: IdeaColumn, position: number): Promise<IdeaCard>;
  update(id: string, fields: IdeaCardFields): Promise<IdeaCard>;
  move(id: string, column: IdeaColumn, position: number): Promise<IdeaCard>;
  delete(id: string): Promise<void>;
}
