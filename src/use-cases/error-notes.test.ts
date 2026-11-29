import { describe, expect, it } from "vitest";
import { InvalidInputError, NotFoundError } from "@/domain/errors";
import { InMemoryErrorNoteRepository, buildErrorNote } from "@/repositories/in-memory-error-note-repository";
import { InMemoryFlashcardRepository } from "@/repositories/in-memory-flashcard-repository";
import { InMemoryStudyDayRepository, buildStudyDay } from "@/repositories/in-memory-study-day-repository";
import {
  getErrorNotebook,
  registerErrorNote,
  repeatErrorNote,
  turnErrorIntoFlashcard,
  type RegisterErrorInput,
} from "@/use-cases/error-notes";

const NOW = new Date("2026-11-28T15:00:00.000Z");

const INPUT: RegisterErrorInput = {
  title: "Esqueci o return",
  description: "Com chaves, a arrow precisa de return.",
  category: "SINTAXE",
  codeWrong: null,
  codeRight: null,
  studyDayId: null,
  courseLesson: null,
};

function createRepositories(notes = [buildErrorNote()]) {
  return {
    errorNotes: new InMemoryErrorNoteRepository(notes, () => NOW),
    studyDays: new InMemoryStudyDayRepository([buildStudyDay({ dayNumber: 7, courseLesson: 7, moduleTitle: "Módulo 1.2" })]),
    flashcards: new InMemoryFlashcardRepository(),
  };
}

describe("caderno de erros", () => {
  it("registra o erro ligado ao dia, preenchendo a aula", async () => {
    const repositories = createRepositories([]);

    const note = await registerErrorNote(repositories, { ...INPUT, studyDayId: "dia-7" });

    expect(note).toMatchObject({ studyDayId: "dia-7", courseLesson: 7, timesRepeated: 1, flashcardId: null });
  });

  it("liga ao dia quando só a aula é informada e aceita aula sem dia", async () => {
    const repositories = createRepositories([]);

    expect(await registerErrorNote(repositories, { ...INPUT, courseLesson: 7 })).toMatchObject({ studyDayId: "dia-7" });
    expect(await registerErrorNote(repositories, { ...INPUT, courseLesson: 99 })).toMatchObject({
      studyDayId: null,
      courseLesson: 99,
    });
  });

  it("recusa um dia que não existe", async () => {
    await expect(registerErrorNote(createRepositories([]), { ...INPUT, studyDayId: "dia-404" })).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });

  it("soma 1 no contador de repetições", async () => {
    const repositories = createRepositories();

    expect((await repeatErrorNote(repositories.errorNotes, "erro-1")).timesRepeated).toBe(2);
    await expect(repeatErrorNote(repositories.errorNotes, "nao-existe")).rejects.toBeInstanceOf(NotFoundError);
  });

  it("filtra por categoria e busca e devolve o ranking completo", async () => {
    const repositories = createRepositories([
      buildErrorNote({ id: "a", title: "Esqueci o return", category: "SINTAXE", timesRepeated: 1 }),
      buildErrorNote({ id: "b", title: "this perdido", category: "ESCOPO", timesRepeated: 4 }),
    ]);

    const notebook = await getErrorNotebook(repositories.errorNotes, { category: "SINTAXE", search: "RETURN" });

    expect(notebook.notes.map((note) => note.id)).toEqual(["a"]);
    expect(notebook.ranking.map((note) => note.id)).toEqual(["b", "a"]);
  });

  it("vira flashcard uma única vez, para revisar agora", async () => {
    const repositories = createRepositories([buildErrorNote({ courseLesson: 7 })]);

    const first = await turnErrorIntoFlashcard(repositories, "erro-1", NOW);
    const second = await turnErrorIntoFlashcard(repositories, "erro-1", NOW);
    const cards = await repositories.flashcards.findAll();

    expect(first.created).toBe(true);
    expect(second).toEqual({ flashcardId: first.flashcardId, created: false });
    expect(cards).toHaveLength(1);
    expect(cards[0]).toMatchObject({ studyDayId: "dia-7", moduleTitle: "Módulo 1.2", nextReviewAt: NOW });
    expect((await repositories.errorNotes.findById("erro-1"))?.flashcardId).toBe(first.flashcardId);
  });

  it("pede uma aula ou dia antes de virar flashcard", async () => {
    await expect(turnErrorIntoFlashcard(createRepositories(), "erro-1", NOW)).rejects.toBeInstanceOf(InvalidInputError);
  });
});
