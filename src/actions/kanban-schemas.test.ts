import { describe, expect, it } from "vitest";
import { noteCardSchema } from "@/actions/kanban-schemas";

const VALID = { studyDayId: "dia-5", title: "Por que usar const?", detail: "", column: "PARA_ESTUDAR" };

describe("noteCardSchema", () => {
  it("aceita um card válido e troca detalhe vazio por null", () => {
    const parsed = noteCardSchema.parse({ ...VALID, title: "  Por que usar const?  " });

    expect(parsed).toEqual({ studyDayId: "dia-5", title: "Por que usar const?", detail: null, column: "PARA_ESTUDAR" });
  });

  it("recusa título em branco", () => {
    const result = noteCardSchema.safeParse({ ...VALID, title: "   " });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe("O título é obrigatório");
  });

  it("aceita título com 120 caracteres e recusa com 121", () => {
    expect(noteCardSchema.safeParse({ ...VALID, title: "a".repeat(120) }).success).toBe(true);
    expect(noteCardSchema.safeParse({ ...VALID, title: "a".repeat(121) }).success).toBe(false);
  });

  it("aceita detalhe com 500 caracteres e recusa com 501", () => {
    expect(noteCardSchema.safeParse({ ...VALID, detail: "b".repeat(500) }).success).toBe(true);
    expect(noteCardSchema.safeParse({ ...VALID, detail: "b".repeat(501) }).success).toBe(false);
  });

  it("recusa coluna desconhecida e dia vazio", () => {
    expect(noteCardSchema.safeParse({ ...VALID, column: "ARQUIVADO" }).success).toBe(false);
    expect(noteCardSchema.safeParse({ ...VALID, studyDayId: "" }).success).toBe(false);
  });
});
