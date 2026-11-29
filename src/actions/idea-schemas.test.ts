import { describe, expect, it } from "vitest";
import { createIdeaSchema, ideaFieldsSchema, moveIdeaSchema } from "@/actions/idea-schemas";

describe("validação das ideias", () => {
  it("usa prioridade média por padrão e troca detalhe vazio por null", () => {
    expect(ideaFieldsSchema.parse({ title: " Atalho ", detail: "  ", category: "MELHORIA" })).toEqual({
      title: "Atalho",
      detail: null,
      category: "MELHORIA",
      priority: "MEDIA",
    });
  });

  it("aceita 120 caracteres no título e 500 no detalhe, e recusa acima disso em português", () => {
    const base = { category: "OUTRO", priority: "BAIXA" };

    expect(ideaFieldsSchema.safeParse({ ...base, title: "a".repeat(120), detail: "b".repeat(500) }).success).toBe(true);
    expect(ideaFieldsSchema.safeParse({ ...base, title: "a".repeat(121), detail: null }).error?.issues[0]?.message).toBe(
      "O título pode ter até 120 caracteres",
    );
    expect(ideaFieldsSchema.safeParse({ ...base, title: "x", detail: "b".repeat(501) }).error?.issues[0]?.message).toBe(
      "O detalhe pode ter até 500 caracteres",
    );
  });

  it("recusa título vazio, categoria e prioridade desconhecidas", () => {
    const result = ideaFieldsSchema.safeParse({ title: " ", detail: null, category: "VIAGEM", priority: "URGENTE" });

    expect(result.error?.issues.map((issue) => issue.message)).toEqual([
      "O título é obrigatório",
      "Escolha uma categoria",
      "Escolha uma prioridade",
    ]);
  });

  it("recusa colunas que não são do quadro de ideias", () => {
    expect(moveIdeaSchema.safeParse({ ideaId: "a", toColumn: "ESTUDANDO" }).error?.issues[0]?.message).toBe("Coluna inválida");
    expect(createIdeaSchema.safeParse({ column: "PARA_ESTUDAR", fields: { title: "x", detail: null, category: "OUTRO" } }).success).toBe(
      false,
    );
  });
});
