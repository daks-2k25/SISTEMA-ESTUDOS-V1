import { describe, expect, it } from "vitest";
import { importPromptsSchema, promptFieldsSchema } from "@/actions/prompt-schemas";

const VALID = { title: " Revisão ", description: "  ", content: "  Texto com espaços  ", category: "REVISAO" };

function messagesFor(input: unknown): string[] {
  const result = promptFieldsSchema.safeParse(input);
  return result.success ? [] : result.error.issues.map((issue) => issue.message);
}

describe("validação dos prompts", () => {
  it("limpa o título, troca descrição vazia por null e preserva o conteúdo como foi escrito", () => {
    expect(promptFieldsSchema.parse(VALID)).toEqual({
      title: "Revisão",
      description: null,
      content: "  Texto com espaços  ",
      category: "REVISAO",
    });
  });

  it("respeita os limites de 120, 300 e 20.000 caracteres", () => {
    expect(messagesFor({ ...VALID, title: "a".repeat(120), description: "b".repeat(300), content: "c".repeat(20_000) })).toEqual([]);
    expect(messagesFor({ ...VALID, title: "a".repeat(121) })).toEqual(["O título pode ter até 120 caracteres"]);
    expect(messagesFor({ ...VALID, description: "b".repeat(301) })).toEqual(["A descrição pode ter até 300 caracteres"]);
    expect(messagesFor({ ...VALID, content: "c".repeat(20_001) })).toEqual(["O conteúdo pode ter até 20.000 caracteres"]);
  });

  it("recusa título e conteúdo vazios e categoria desconhecida, em português", () => {
    expect(messagesFor({ title: " ", description: null, content: "  ", category: "OUTRA" })).toEqual([
      "O título é obrigatório",
      "O conteúdo é obrigatório",
      "Escolha uma categoria",
    ]);
  });

  it("recusa importação sem itens", () => {
    expect(importPromptsSchema.safeParse({ items: [] }).error?.issues[0]?.message).toBe("Nenhum arquivo válido para importar");
  });
});
