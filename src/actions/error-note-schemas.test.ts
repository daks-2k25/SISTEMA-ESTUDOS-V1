import { describe, expect, it } from "vitest";
import { errorFilterSchema, registerErrorSchema } from "@/actions/error-note-schemas";

const VALID = {
  title: "  Esqueci o return ",
  description: "Com chaves precisa de return.",
  category: "SINTAXE",
  codeWrong: "   ",
  codeRight: "const f = () => 1",
  studyDayId: null,
  courseLesson: 7,
};

describe("registerErrorSchema", () => {
  it("limpa espaços e troca código vazio por null", () => {
    expect(registerErrorSchema.parse(VALID)).toMatchObject({
      title: "Esqueci o return",
      codeWrong: null,
      codeRight: "const f = () => 1",
    });
  });

  it("recusa título vazio, categoria desconhecida e aula inválida com mensagens em português", () => {
    const result = registerErrorSchema.safeParse({ ...VALID, title: " ", category: "TIPAGEM", courseLesson: 0 });

    expect(result.success).toBe(false);
    expect(result.error?.issues.map((issue) => issue.message)).toEqual([
      "O título é obrigatório",
      "Escolha uma categoria",
      "A aula precisa ser maior que zero",
    ]);
  });
});

describe("errorFilterSchema", () => {
  it("ignora categoria desconhecida em vez de quebrar a página", () => {
    expect(errorFilterSchema.parse({ category: "XYZ", search: "  closure " })).toEqual({ category: null, search: "closure" });
  });
});
