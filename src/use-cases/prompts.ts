import { defaultPrompts } from "@/domain/default-prompts";
import { NotFoundError } from "@/domain/errors";
import { DEFAULT_PROMPT_CATEGORY, type Prompt, type PromptFields } from "@/domain/prompt";
import type { PromptRepository } from "@/repositories/prompt-repository";
import { comparePrompts } from "@/services/prompt-gallery";

export interface PromptToImport {
  title: string;
  content: string;
}

export interface PromptExport {
  version: 1;
  exportedAt: string;
  prompts: Prompt[];
}

async function requirePrompt(repository: PromptRepository, id: string): Promise<Prompt> {
  const prompt = await repository.findById(id);
  if (!prompt) throw new NotFoundError("Prompt");
  return prompt;
}

export async function listPrompts(repository: PromptRepository): Promise<Prompt[]> {
  return (await repository.findAll()).sort(comparePrompts);
}

export async function createPrompt(repository: PromptRepository, fields: PromptFields): Promise<Prompt> {
  return repository.create({ ...fields, favorite: false });
}

export async function updatePrompt(repository: PromptRepository, id: string, fields: PromptFields): Promise<Prompt> {
  await requirePrompt(repository, id);
  return repository.update(id, fields);
}

export async function deletePrompt(repository: PromptRepository, id: string): Promise<void> {
  await requirePrompt(repository, id);
  await repository.delete(id);
}

export async function setPromptFavorite(repository: PromptRepository, id: string, favorite: boolean): Promise<Prompt> {
  await requirePrompt(repository, id);
  return repository.setFavorite(id, favorite);
}

export async function registerPromptUse(repository: PromptRepository, id: string): Promise<number> {
  await requirePrompt(repository, id);
  return (await repository.incrementUses(id)).uses;
}

export async function importPrompts(repository: PromptRepository, items: PromptToImport[]): Promise<number> {
  return repository.createMany(
    items.map((item) => ({
      title: item.title,
      content: item.content,
      description: null,
      category: DEFAULT_PROMPT_CATEGORY,
      favorite: false,
    })),
  );
}

export async function restoreDefaultPrompts(repository: PromptRepository): Promise<string[]> {
  const existing = new Set(await repository.findTitles());
  const missing = defaultPrompts.filter((prompt) => !existing.has(prompt.title));
  await repository.createMany(
    missing.map((prompt) => ({
      title: prompt.title,
      description: prompt.description,
      content: prompt.content,
      category: prompt.category,
      favorite: false,
    })),
  );
  return missing.map((prompt) => prompt.title);
}

export async function exportPrompts(repository: PromptRepository, now: Date): Promise<PromptExport> {
  return { version: 1, exportedAt: now.toISOString(), prompts: await listPrompts(repository) };
}

export function promptsFileName(now: Date): string {
  return "devjr120-prompts-" + now.toISOString().slice(0, 19).replaceAll(":", "-") + ".json";
}
