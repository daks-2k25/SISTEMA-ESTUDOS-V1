import { describe, expect, it } from "vitest";
import { appendQuizRequest, clampQuizCount } from "@/services/quiz-request";

describe("pedido de quiz", () => {
  it("limita a quantidade de perguntas entre 3 e 10", () => {
    expect(clampQuizCount(1)).toBe(3);
    expect(clampQuizCount(99)).toBe(10);
    expect(clampQuizCount(Number.NaN)).toBe(5);
    expect(clampQuizCount(6.4)).toBe(6);
  });

  it("acrescenta o tipo e a quantidade à mensagem", () => {
    expect(appendQuizRequest("Tema: closures", { mode: "multipla", count: 4 })).toBe(
      "Tema: closures\n\n[Pedido de quiz: 4 perguntas, tipo só múltipla escolha]",
    );
    expect(appendQuizRequest("x", { mode: "misto", count: 5 })).toContain("misto (múltipla escolha, código e lacuna)");
  });
});
