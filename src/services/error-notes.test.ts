import { describe, expect, it } from "vitest";
import { buildErrorNote } from "@/repositories/in-memory-error-note-repository";
import { ERROR_FLASHCARD_QUESTION, buildErrorFlashcard, rankFrequentErrors } from "@/services/error-notes";

const NOW = new Date("2026-11-28T15:00:00.000Z");

describe("rankFrequentErrors", () => {
  it("ordena pelo número de repetições e desempata pelo mais recente", () => {
    const notes = [
      buildErrorNote({ id: "a", timesRepeated: 2, createdAt: new Date("2026-11-01T00:00:00.000Z") }),
      buildErrorNote({ id: "b", timesRepeated: 5 }),
      buildErrorNote({ id: "c", timesRepeated: 2, createdAt: new Date("2026-11-10T00:00:00.000Z") }),
      buildErrorNote({ id: "d", timesRepeated: 1 }),
    ];

    expect(rankFrequentErrors(notes, 3).map((note) => note.id)).toEqual(["b", "c", "a"]);
  });

  it("devolve lista vazia sem erros ou com limite zero", () => {
    expect(rankFrequentErrors([], 5)).toEqual([]);
    expect(rankFrequentErrors([buildErrorNote()], 0)).toEqual([]);
  });

  it("não altera a lista original", () => {
    const notes = [buildErrorNote({ id: "a", timesRepeated: 1 }), buildErrorNote({ id: "b", timesRepeated: 3 })];
    rankFrequentErrors(notes, 5);

    expect(notes.map((note) => note.id)).toEqual(["a", "b"]);
  });
});

describe("buildErrorFlashcard", () => {
  const day = { studyDayId: "dia-7", moduleTitle: "Módulo 1.2" };

  it("pergunta com o código errado e responde com a explicação e o código certo", () => {
    const note = buildErrorNote({ codeWrong: "const f = () => { 1 }", codeRight: "const f = () => 1" });

    expect(buildErrorFlashcard(note, day, NOW)).toEqual({
      studyDayId: "dia-7",
      moduleTitle: "Módulo 1.2",
      question: ERROR_FLASHCARD_QUESTION + "\n\nconst f = () => { 1 }",
      answer: "Arrow function com chaves precisa de return.",
      codeExample: "```js\nconst f = () => 1\n```",
      nextReviewAt: NOW,
    });
  });

  it("usa o título quando não há código", () => {
    const card = buildErrorFlashcard(buildErrorNote(), day, NOW);

    expect(card.question).toBe(ERROR_FLASHCARD_QUESTION + "\n\nEsqueci o return");
    expect(card.codeExample).toBeNull();
  });
});
