import { describe, expect, it } from "vitest";
import { GEMINI_CARD_LABEL } from "@/domain/generated-quiz";
import { InMemoryGeneratedQuizRepository, InMemoryQuizErrorLinkRepository } from "@/repositories/in-memory-generated-quiz-repositories";
import { InMemoryKanbanCardRepository } from "@/repositories/in-memory-kanban-card-repository";
import { buildStudyDay, InMemoryStudyDayRepository } from "@/repositories/in-memory-study-day-repository";
import { buildQuiz, buildQuizQuestion } from "@/services/quiz-fixtures";
import {
  importGeneratedQuizzes,
  planGeneratedQuizImport,
  submitGeneratedQuizAttempt,
  type AttemptDependencies,
} from "@/use-cases/generated-quizzes";

function importText(overrides: Record<string, unknown> = {}): string {
  return JSON.stringify({
    courseLesson: 2,
    topic: "Arrow functions",
    title: "Arrow functions na prática",
    questions: [
      { id: "q1", prompt: "O que faz uma arrow function?", options: [{ id: "a", text: "A" }, { id: "b", text: "B" }], correctOptionId: "a", explanation: "Porque sim." },
      { id: "q2", prompt: "O this da arrow function vem de onde?", options: [{ id: "a", text: "A" }, { id: "b", text: "B" }], correctOptionId: "b", explanation: "Do escopo." },
    ],
    ...overrides,
  });
}

function setup(): AttemptDependencies {
  const kanbanCards = new InMemoryKanbanCardRepository();
  return {
    studyDays: new InMemoryStudyDayRepository([
      buildStudyDay({ dayNumber: 1, quizContent: buildQuiz({ questions: [buildQuizQuestion({ prompt: "O que faz uma arrow function?" })] }) }),
      buildStudyDay({ dayNumber: 2, quizScore: 70 }),
    ]),
    generatedQuizzes: new InMemoryGeneratedQuizRepository(),
    kanbanCards,
    errorLinks: new InMemoryQuizErrorLinkRepository(kanbanCards),
  };
}

describe("importação de quiz gerado", () => {
  it("descarta perguntas que já existem em outros quizzes", async () => {
    const plan = await planGeneratedQuizImport(setup(), importText());

    expect(plan.ready).toHaveLength(1);
    expect(plan.ready[0]).toMatchObject({ dayNumber: 2, questionCount: 1, repeatedCount: 1, topic: "Arrow functions" });
  });

  it("recusa aula inexistente e quiz inteiro repetido", async () => {
    const deps = setup();
    expect((await planGeneratedQuizImport(deps, importText({ courseLesson: 99 }))).errors[0].message).toContain("não existe dia");
    const repeated = importText({ questions: [buildQuizQuestion({ prompt: "o que faz uma ARROW function" })] });
    expect((await planGeneratedQuizImport(deps, repeated)).errors[0].message).toContain("já existem");
  });

  it("importa como quiz extra sem mexer no quiz do dia", async () => {
    const deps = setup();

    expect(await importGeneratedQuizzes(deps, importText())).toBe(1);

    const [quiz] = await deps.generatedQuizzes.findAll();
    expect(quiz).toMatchObject({ kind: "EXTRA", studyDayId: "dia-2", attempts: 0 });
    expect((await deps.studyDays.findById("dia-1"))?.quizContent?.questions).toHaveLength(1);
  });
});

describe("resposta ao quiz gerado", () => {
  async function importedQuiz(deps: AttemptDependencies) {
    await importGeneratedQuizzes(deps, importText({ questions: [
      { id: "q1", prompt: "Pergunta A", options: [{ id: "a", text: "A" }, { id: "b", text: "B" }], correctOptionId: "a", explanation: "Porque A." },
      { id: "q2", prompt: "Pergunta B", options: [{ id: "a", text: "A" }, { id: "b", text: "B" }], correctOptionId: "b", explanation: "Porque B." },
    ] }));
    return (await deps.generatedQuizzes.findAll())[0];
  }

  it("guarda acerto e erro por pergunta e cria cards do Gemini no Kanban", async () => {
    const deps = setup();
    const quiz = await importedQuiz(deps);

    const result = await submitGeneratedQuizAttempt(deps, quiz.id, { q1: "a", q2: "a" });

    expect(result).toEqual({ score: 50, correct: 1, total: 2, cardsCreated: 1 });
    expect((await deps.generatedQuizzes.findResults(quiz.id)).map((item) => [item.questionId, item.correct])).toEqual([
      ["q1", true],
      ["q2", false],
    ]);
    const [card] = await deps.kanbanCards.findAll();
    expect(card).toMatchObject({ column: "PARA_ESTUDAR", label: GEMINI_CARD_LABEL });
    expect(card.description).toContain("Porque B.");
    expect(card.description).toContain("Resposta certa: B");
  });

  it("só altera a nota do dia quando a nota nova é maior", async () => {
    const deps = setup();
    const quiz = await importedQuiz(deps);

    await submitGeneratedQuizAttempt(deps, quiz.id, { q1: "a", q2: "a" });
    expect((await deps.studyDays.findById("dia-2"))?.quizScore).toBe(70);

    await submitGeneratedQuizAttempt(deps, quiz.id, { q1: "a", q2: "b" });
    expect((await deps.studyDays.findById("dia-2"))?.quizScore).toBe(100);
  });

  it("não duplica card pendente, mas cria outro se o anterior já estava em Feito", async () => {
    const deps = setup();
    const quiz = await importedQuiz(deps);
    await submitGeneratedQuizAttempt(deps, quiz.id, { q1: "a", q2: "a" });

    expect((await submitGeneratedQuizAttempt(deps, quiz.id, { q1: "a", q2: "a" })).cardsCreated).toBe(0);

    const [card] = await deps.kanbanCards.findAll();
    await deps.kanbanCards.placeInColumn("FEITO", [card.id]);
    expect((await submitGeneratedQuizAttempt(deps, quiz.id, { q1: "a", q2: "a" })).cardsCreated).toBe(1);
  });

  it("exige todas as respostas e recusa opção inexistente", async () => {
    const deps = setup();
    const quiz = await importedQuiz(deps);

    await expect(submitGeneratedQuizAttempt(deps, quiz.id, { q1: "a" })).rejects.toThrow("Responda todas");
    await expect(submitGeneratedQuizAttempt(deps, quiz.id, { q1: "a", q2: "zzz" })).rejects.toThrow("Responda todas");
  });
});
