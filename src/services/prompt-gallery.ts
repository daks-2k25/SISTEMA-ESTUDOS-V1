import type { Prompt, PromptFilter } from "@/domain/prompt";

type SearchablePrompt = Pick<Prompt, "title" | "description" | "content" | "category" | "favorite">;

const PREVIEW_LINES = 2;

function normalize(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

function matchesSearch(prompt: SearchablePrompt, search: string): boolean {
  const term = normalize(search.trim());
  if (term === "") return true;
  return normalize([prompt.title, prompt.description ?? "", prompt.content].join(" ")).includes(term);
}

export function comparePrompts(first: SearchablePrompt, second: SearchablePrompt): number {
  return Number(second.favorite) - Number(first.favorite) || first.title.localeCompare(second.title, "pt-BR");
}

export function filterPrompts<Item extends SearchablePrompt>(prompts: Item[], filter: PromptFilter): Item[] {
  return prompts
    .filter((prompt) => filter.category === null || prompt.category === filter.category)
    .filter((prompt) => !filter.favoritesOnly || prompt.favorite)
    .filter((prompt) => matchesSearch(prompt, filter.search))
    .sort(comparePrompts);
}

export function previewLines(content: string): string {
  return content
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "")
    .slice(0, PREVIEW_LINES)
    .join("\n");
}
