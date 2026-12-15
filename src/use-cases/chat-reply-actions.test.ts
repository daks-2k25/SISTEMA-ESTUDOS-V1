import { describe, expect, it } from "vitest";
import { buildFlashcard, InMemoryFlashcardRepository } from "@/repositories/in-memory-flashcard-repository";
import { InMemoryKanbanCardRepository } from "@/repositories/in-memory-kanban-card-repository";
import { buildStudyDay, InMemoryStudyDayRepository } from "@/repositories/in-memory-study-day-repository";
import { addReplyToKanban, saveReplyFlashcard } from "@/use-cases/chat-reply-actions";

const NOW = new Date("2026-12-10T15:00:00.000Z");

describe("ações em respostas do chat", () => {
  it("cria card no Kanban com título e detalhe cortados", async () => {
    const cards = new InMemoryKanbanCardRepository();

    const card = await addReplyToKanban(cards, { question: "p".repeat(300), reply: "r".repeat(900) });

    expect(card.title).toHaveLength(120);
    expect(card.description).toHaveLength(500);
    expect(card.column).toBe("PARA_ESTUDAR");
    expect(card.label).toBe("Adicionado por Gemini");
  });

  it("salva flashcard no dia atual e evita pergunta repetida", async () => {
    const studyDays = new InMemoryStudyDayRepository([
      buildStudyDay({ dayNumber: 1, isCompleted: true }),
      buildStudyDay({ dayNumber: 2 }),
    ]);
    const flashcards = new InMemoryFlashcardRepository([buildFlashcard({ studyDayId: "dia-2", question: "O que é closure?" })]);
    const repositories = { studyDays, flashcards };

    await saveReplyFlashcard(repositories, { question: "O que é hoisting?", answer: "Elevação.", dayNumber: null }, NOW);
    expect((await flashcards.findAll()).filter((card) => card.studyDayId === "dia-2")).toHaveLength(2);

    await expect(
      saveReplyFlashcard(repositories, { question: " o que é  closure? ", answer: "x", dayNumber: null }, NOW),
    ).rejects.toThrow("já existe");
  });
});
