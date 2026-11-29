import { describe, expect, it } from "vitest";
import type { PromptFilter } from "@/domain/prompt";
import { buildPrompt } from "@/repositories/in-memory-prompt-repository";
import { filterPrompts, previewLines } from "@/services/prompt-gallery";

const PROMPTS = [
  buildPrompt({ id: "revisao", title: "Revisão semanal", category: "REVISAO", content: "Revise closures." }),
  buildPrompt({ id: "codigo", title: "Corrigir código", category: "CODIGO", favorite: true, content: "Olhe meu código." }),
  buildPrompt({ id: "aula", title: "Aula nova", category: "CURSO", description: "Professor de JavaScript", content: "Continue." }),
];

const ALL: PromptFilter = { search: "", category: null, favoritesOnly: false };

function idsFor(filter: Partial<PromptFilter>): string[] {
  return filterPrompts(PROMPTS, { ...ALL, ...filter }).map((prompt) => prompt.id);
}

describe("busca e filtros da galeria", () => {
  it("mostra favoritos primeiro e depois por título", () => {
    expect(idsFor({})).toEqual(["codigo", "aula", "revisao"]);
  });

  it("busca no título, na descrição e no conteúdo, sem diferenciar acentos e maiúsculas", () => {
    expect(idsFor({ search: "REVISAO" })).toEqual(["revisao"]);
    expect(idsFor({ search: "javascript" })).toEqual(["aula"]);
    expect(idsFor({ search: "closures" })).toEqual(["revisao"]);
    expect(idsFor({ search: "nada disso" })).toEqual([]);
  });

  it("filtra por categoria e por favoritos, combinando com a busca", () => {
    expect(idsFor({ category: "CURSO" })).toEqual(["aula"]);
    expect(idsFor({ favoritesOnly: true })).toEqual(["codigo"]);
    expect(idsFor({ favoritesOnly: true, search: "aula" })).toEqual([]);
  });

  it("mostra as duas primeiras linhas com texto", () => {
    expect(previewLines("# Título\n\n  Linha dois  \nLinha três")).toBe("# Título\nLinha dois");
  });
});
