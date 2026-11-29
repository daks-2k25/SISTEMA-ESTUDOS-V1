import type { NewPrompt, Prompt, PromptFields } from "@/domain/prompt";
import type { PromptRepository } from "@/repositories/prompt-repository";

export class InMemoryPromptRepository implements PromptRepository {
  private prompts: Prompt[];
  private sequence = 0;

  constructor(initialPrompts: Prompt[] = [], private readonly now: () => Date = () => new Date()) {
    this.prompts = initialPrompts.map((prompt) => ({ ...prompt }));
  }

  async findAll(): Promise<Prompt[]> {
    return this.prompts.map((prompt) => ({ ...prompt }));
  }

  async findById(id: string): Promise<Prompt | null> {
    const prompt = this.prompts.find((item) => item.id === id);
    return prompt ? { ...prompt } : null;
  }

  async findTitles(): Promise<string[]> {
    return this.prompts.map((prompt) => prompt.title);
  }

  async create(data: NewPrompt): Promise<Prompt> {
    this.sequence += 1;
    const prompt: Prompt = { ...data, id: "prompt-novo-" + this.sequence, uses: 0, createdAt: this.now(), updatedAt: this.now() };
    this.prompts.push(prompt);
    return { ...prompt };
  }

  async createMany(data: NewPrompt[]): Promise<number> {
    for (const item of data) await this.create(item);
    return data.length;
  }

  async update(id: string, fields: PromptFields): Promise<Prompt> {
    return { ...Object.assign(this.require(id), fields, { updatedAt: this.now() }) };
  }

  async setFavorite(id: string, favorite: boolean): Promise<Prompt> {
    return { ...Object.assign(this.require(id), { favorite }) };
  }

  async incrementUses(id: string): Promise<Prompt> {
    const prompt = this.require(id);
    prompt.uses += 1;
    return { ...prompt };
  }

  async delete(id: string): Promise<void> {
    this.prompts = this.prompts.filter((prompt) => prompt.id !== id);
  }

  private require(id: string): Prompt {
    const prompt = this.prompts.find((item) => item.id === id);
    if (!prompt) throw new Error("Prompt não encontrado: " + id);
    return prompt;
  }
}

export function buildPrompt(overrides: Partial<Prompt> = {}): Prompt {
  return {
    id: "prompt-1",
    title: "Revisão da aula",
    description: null,
    content: "Revise a aula {{AULA}} comigo.",
    category: "REVISAO",
    favorite: false,
    uses: 0,
    createdAt: new Date("2026-11-20T12:00:00.000Z"),
    updatedAt: new Date("2026-11-20T12:00:00.000Z"),
    ...overrides,
  };
}
