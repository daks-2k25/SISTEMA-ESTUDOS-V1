import type { NewPrompt, Prompt, PromptFields } from "@/domain/prompt";

export interface PromptRepository {
  findAll(): Promise<Prompt[]>;
  findById(id: string): Promise<Prompt | null>;
  findTitles(): Promise<string[]>;
  create(data: NewPrompt): Promise<Prompt>;
  createMany(data: NewPrompt[]): Promise<number>;
  update(id: string, fields: PromptFields): Promise<Prompt>;
  setFavorite(id: string, favorite: boolean): Promise<Prompt>;
  incrementUses(id: string): Promise<Prompt>;
  delete(id: string): Promise<void>;
}
