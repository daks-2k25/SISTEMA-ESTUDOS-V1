import { describe, expect, it } from "vitest";
import { InMemoryErrorNoteRepository, buildErrorNote } from "@/repositories/in-memory-error-note-repository";
import { InMemoryFlashcardRepository, buildFlashcard } from "@/repositories/in-memory-flashcard-repository";
import { InMemoryGeneratedQuizRepository, buildGeneratedQuiz } from "@/repositories/in-memory-generated-quiz-repositories";
import { InMemoryKanbanCardRepository, buildKanbanCard } from "@/repositories/in-memory-kanban-card-repository";
import { getLessonFolder } from "@/use-cases/lesson-folder";

const origin = { studyDayId: "dia-23", dayNumber: 23, sourceLesson: null };

async function quizzesOf(...studyDayIds: string[]) {
  const repository = new InMemoryGeneratedQuizRepository();
  for (const studyDayId of studyDayIds) await repository.create(buildGeneratedQuiz({ studyDayId }));
  return repository;
}

describe("getLessonFolder", () => {
  it("junta só o que é do dia, com pendentes antes dos feitos", async () => {
    const folder = await getLessonFolder(
      {
        kanbanCards: new InMemoryKanbanCardRepository([
          buildKanbanCard({ id: "feito", column: "FEITO", origin }),
          buildKanbanCard({ id: "pendente", column: "coluna-criada", origin }),
          buildKanbanCard({ id: "solto" }),
        ]),
        flashcards: new InMemoryFlashcardRepository([
          buildFlashcard({ id: "f23", studyDayId: "dia-23" }),
          buildFlashcard({ id: "f9", studyDayId: "dia-9" }),
        ]),
        errorNotes: new InMemoryErrorNoteRepository([
          buildErrorNote({ id: "raro", studyDayId: "dia-23", timesRepeated: 1 }),
          buildErrorNote({ id: "frequente", studyDayId: "dia-23", timesRepeated: 3 }),
          buildErrorNote({ id: "outro-dia", studyDayId: "dia-9" }),
        ]),
        generatedQuizzes: await quizzesOf("dia-23", "dia-9"),
      },
      "dia-23",
    );

    expect(folder.cards.items.map((card) => card.id)).toEqual(["pendente", "feito"]);
    expect(folder.cards).toMatchObject({ done: 1, pending: 1 });
    expect(folder.flashcards.map((card) => card.id)).toEqual(["f23"]);
    expect(folder.errors.map((error) => error.id)).toEqual(["frequente", "raro"]);
    expect(folder.quizzes).toHaveLength(1);
    expect(folder.isEmpty).toBe(false);
  });

  it("avisa quando o dia ainda não tem nada", async () => {
    const folder = await getLessonFolder(
      {
        kanbanCards: new InMemoryKanbanCardRepository(),
        flashcards: new InMemoryFlashcardRepository(),
        errorNotes: new InMemoryErrorNoteRepository(),
        generatedQuizzes: new InMemoryGeneratedQuizRepository(),
      },
      "dia-23",
    );

    expect(folder.isEmpty).toBe(true);
  });
});
