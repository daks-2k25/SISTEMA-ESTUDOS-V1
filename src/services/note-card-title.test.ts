import { describe, expect, it } from "vitest";
import { suggestCardTitle } from "@/services/note-card-title";

const NOTES = "Aula de closures\n- Por que o contador lembra o valor?\n\nVer depois";

function cursorAt(text: string, fragment: string) {
  const index = NOTES.indexOf(fragment) + text.length;
  return { start: index, end: index };
}

describe("suggestCardTitle", () => {
  it("usa o texto selecionado", () => {
    const start = NOTES.indexOf("contador");
    const title = suggestCardTitle(NOTES, { start, end: start + "contador lembra".length });

    expect(title).toBe("contador lembra");
  });

  it("usa a linha do cursor quando não há seleção, sem o marcador de lista", () => {
    expect(suggestCardTitle(NOTES, cursorAt("Por que", "Por que"))).toBe("Por que o contador lembra o valor?");
  });

  it("usa a primeira linha quando o cursor está no início", () => {
    expect(suggestCardTitle(NOTES, { start: 0, end: 0 })).toBe("Aula de closures");
  });

  it("fica em branco quando a linha do cursor está vazia", () => {
    const emptyLine = NOTES.indexOf("\n\n") + 1;

    expect(suggestCardTitle(NOTES, { start: emptyLine, end: emptyLine })).toBe("");
  });

  it("fica em branco quando as notas estão vazias", () => {
    expect(suggestCardTitle("", { start: 0, end: 0 })).toBe("");
  });

  it("ignora uma seleção só de espaços e usa a linha", () => {
    const notes = "Event loop   ";
    expect(suggestCardTitle(notes, { start: 10, end: 13 })).toBe("Event loop");
  });

  it("corta o título em 120 caracteres", () => {
    const longLine = "a".repeat(200);

    expect(suggestCardTitle(longLine, { start: 0, end: 200 })).toHaveLength(120);
  });
});
