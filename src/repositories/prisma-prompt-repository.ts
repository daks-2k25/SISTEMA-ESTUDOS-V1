import type { PrismaClient, Prompt as PromptRow } from "@prisma/client";
import type { NewPrompt, Prompt, PromptFields } from "@/domain/prompt";
import type { PromptRepository } from "@/repositories/prompt-repository";

function toPrompt(row: PromptRow): Prompt {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    content: row.content,
    category: row.category,
    favorite: row.favorite,
    uses: row.uses,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export class PrismaPromptRepository implements PromptRepository {
  constructor(private readonly client: PrismaClient) {}

  async findAll(): Promise<Prompt[]> {
    const rows = await this.client.prompt.findMany({ orderBy: [{ favorite: "desc" }, { title: "asc" }] });
    return rows.map(toPrompt);
  }

  async findById(id: string): Promise<Prompt | null> {
    const row = await this.client.prompt.findUnique({ where: { id } });
    return row ? toPrompt(row) : null;
  }

  async findTitles(): Promise<string[]> {
    const rows = await this.client.prompt.findMany({ select: { title: true } });
    return rows.map((row) => row.title);
  }

  async create(data: NewPrompt): Promise<Prompt> {
    return toPrompt(await this.client.prompt.create({ data }));
  }

  async createMany(data: NewPrompt[]): Promise<number> {
    if (data.length === 0) return 0;
    return (await this.client.prompt.createMany({ data })).count;
  }

  async update(id: string, fields: PromptFields): Promise<Prompt> {
    return toPrompt(await this.client.prompt.update({ where: { id }, data: fields }));
  }

  async setFavorite(id: string, favorite: boolean): Promise<Prompt> {
    return toPrompt(await this.client.prompt.update({ where: { id }, data: { favorite } }));
  }

  async incrementUses(id: string): Promise<Prompt> {
    return toPrompt(await this.client.prompt.update({ where: { id }, data: { uses: { increment: 1 } } }));
  }

  async delete(id: string): Promise<void> {
    await this.client.prompt.delete({ where: { id } });
  }
}
