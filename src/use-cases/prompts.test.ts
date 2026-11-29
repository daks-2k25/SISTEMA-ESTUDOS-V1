import { describe, expect, it } from "vitest";
import { defaultPrompts } from "@/domain/default-prompts";
import { NotFoundError } from "@/domain/errors";
import type { PromptFields } from "@/domain/prompt";
import { InMemoryPromptRepository, buildPrompt } from "@/repositories/in-memory-prompt-repository";
import {
  createPrompt,
  deletePrompt,
  exportPrompts,
  importPrompts,
  listPrompts,
  registerPromptUse,
  restoreDefaultPrompts,
  setPromptFavorite,
  updatePrompt,
} from "@/use-cases/prompts";

const NOW = new Date("2026-11-28T15:00:00.000Z");

const FIELDS: PromptFields = {
  title: "Correção de código",
  description: "Revisa meu código linha a linha",
  content: "Corrija: {{CODIGO}}",
  category: "CODIGO",
};

function createRepository() {
  return new InMemoryPromptRepository([buildPrompt()], () => NOW);
}

describe("galeria de prompts", () => {
  it("cria sem favorito e com zero usos", async () => {
    const prompt = await createPrompt(createRepository(), FIELDS);

    expect(prompt).toMatchObject({ ...FIELDS, favorite: false, uses: 0 });
  });

  it("edita, favorita e lista os favoritos primeiro", async () => {
    const repository = createRepository();
    const created = await createPrompt(repository, FIELDS);

    await updatePrompt(repository, "prompt-1", { ...FIELDS, title: "Zeta revisão" });
    await setPromptFavorite(repository, created.id, true);

    expect((await listPrompts(repository)).map((prompt) => prompt.title)).toEqual(["Correção de código", "Zeta revisão"]);
  });

  it("soma 1 a cada uso", async () => {
    const repository = createRepository();

    await registerPromptUse(repository, "prompt-1");

    expect(await registerPromptUse(repository, "prompt-1")).toBe(2);
  });

  it("exclui e recusa prompt inexistente", async () => {
    const repository = createRepository();

    await deletePrompt(repository, "prompt-1");

    expect(await repository.findAll()).toEqual([]);
    await expect(deletePrompt(repository, "prompt-1")).rejects.toBeInstanceOf(NotFoundError);
    await expect(registerPromptUse(repository, "prompt-1")).rejects.toBeInstanceOf(NotFoundError);
  });

  it("importa arquivos na categoria Outros", async () => {
    const repository = new InMemoryPromptRepository([], () => NOW);

    expect(await importPrompts(repository, [{ title: "Revisão", content: "Texto" }])).toBe(1);
    expect((await repository.findAll())[0]).toMatchObject({ title: "Revisão", category: "OUTROS", description: null });
  });

  it("restaura os prompts padrão sem duplicar e sem sobrescrever o que foi editado", async () => {
    const repository = new InMemoryPromptRepository([], () => NOW);

    expect(await restoreDefaultPrompts(repository)).toEqual(defaultPrompts.map((prompt) => prompt.title));
    const course = (await repository.findAll()).find((prompt) => prompt.category === "CURSO");
    if (!course) throw new Error("Prompt do curso não foi criado");
    await updatePrompt(repository, course.id, { ...course, content: "Minha versão" });

    expect(await restoreDefaultPrompts(repository)).toEqual([]);
    const prompts = await repository.findAll();
    expect(prompts).toHaveLength(2);
    expect(prompts.find((prompt) => prompt.id === course.id)?.content).toBe("Minha versão");
  });

  it("exporta todos com a data", async () => {
    const data = await exportPrompts(createRepository(), NOW);

    expect(data).toMatchObject({ version: 1, exportedAt: "2026-11-28T15:00:00.000Z" });
    expect(data.prompts).toHaveLength(1);
  });
});
