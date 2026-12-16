import { describe, expect, it } from "vitest";
import { buildGeneratedQuiz, buildQuizResult } from "@/repositories/in-memory-generated-quiz-repositories";
import { extractQuizJson } from "@/services/chat-reply-extract";
import { evaluateCycle } from "@/services/quiz-cycle";
import { buildQuizHistoryContext, collectKnownPrompts, dropRepeatedQuestions, normalizePrompt } from "@/services/quiz-dedupe";
import { buildErrorCardFields } from "@/services/quiz-error-cards";
import { buildQuiz, buildQuizQuestion } from "@/services/quiz-fixtures";
import { quizSchema } from "@/domain/quiz";
import { buildCycleHistory, summarizeWeakPoints } from "@/services/weak-points";

describe("repetição de perguntas", () => {
  it("normaliza acentos, caixa e pontuação", () => {
    expect(normalizePrompt("  O que é  Closure?! ")).toBe("o que e closure");
  });

  it("remove perguntas conhecidas e repetidas dentro do próprio quiz", () => {
    const known = collectKnownPrompts([buildQuiz({ questions: [buildQuizQuestion({ prompt: "O que é closure?" })] })]);
    const quiz = buildQuiz({ questions: [
      buildQuizQuestion({ id: "a", prompt: "o que e CLOSURE" }),
      buildQuizQuestion({ id: "b", prompt: "Nova pergunta" }),
      buildQuizQuestion({ id: "c", prompt: "Nova pergunta!" }),
    ] });

    const result = dropRepeatedQuestions(quiz, known);

    expect(result.quiz?.questions.map((question) => question.id)).toEqual(["b"]);
    expect(result.repeated).toBe(2);
  });

  it("monta o contexto com as perguntas já feitas", () => {
    expect(buildQuizHistoryContext([])).toBeNull();
    expect(buildQuizHistoryContext([buildQuiz()])).toContain("- O que uma closure guarda?");
  });
});

describe("formato do quiz", () => {
  it("aceita perguntas antigas (sem kind e code) e as novas de código e lacuna", () => {
    const parsed = quizSchema.parse({
      title: "T",
      questions: [
        { id: "q1", prompt: "P", options: [{ id: "a", text: "A" }, { id: "b", text: "B" }], correctOptionId: "a", explanation: "E" },
        { id: "q2", kind: "codigo", code: "console.log(1)", prompt: "P", options: [{ id: "a", text: "1" }, { id: "b", text: "2" }], correctOptionId: "a", explanation: "E" },
      ],
    });

    expect(parsed.questions.map((question) => [question.kind, question.code])).toEqual([["multipla", null], ["codigo", "console.log(1)"]]);
  });

  it("acha o JSON do quiz na resposta do assistente", () => {
    const json = JSON.stringify({ courseLesson: 7, title: "T", questions: [buildQuizQuestion()] });

    expect(extractQuizJson("Segue:\n```json\n" + json + "\n```")).toBe(json);
    expect(extractQuizJson("```js\nconst a = 1;\n```")).toBeNull();
  });
});

describe("ciclo do quiz", () => {
  it("considera estudada a pergunta cujos cards estão todos em Feito", () => {
    const status = evaluateCycle(["q1", "q2", "q3"], [
      { questionId: "q1", column: "FEITO", flashcardId: null, flashcardPassedAt: null, flashcardDismissed: false },
      { questionId: "q2", column: "FEITO", flashcardId: null, flashcardPassedAt: null, flashcardDismissed: false },
      { questionId: "q2", column: "PARA_ESTUDAR", flashcardId: null, flashcardPassedAt: null, flashcardDismissed: false },
    ]);

    expect(status).toEqual({ total: 3, studied: 1, removed: 1, pending: 1, flashcardsDone: 0, flashcardsPending: 2, unlocked: false });
  });

  it("não libera quando não há erros", () => {
    expect(evaluateCycle([], []).unlocked).toBe(false);
  });
});

describe("card de erro", () => {
  it("traz a resposta certa e a explicação, com o rótulo do Gemini", () => {
    const fields = buildErrorCardFields(buildQuizQuestion({ prompt: "x".repeat(300) }));

    expect(fields.title).toHaveLength(120);
    expect(fields.label).toBe("Adicionado por Gemini");
    expect(fields.description).toContain("Resposta certa: As variáveis do escopo de criação");
    expect(fields.description).toContain("Por quê: A função continua");
  });
});

describe("pontos fracos", () => {
  it("ordena os temas pela taxa de erro e conta reforços", () => {
    const quizzes = [
      buildGeneratedQuiz({ id: "a", topic: "Closures" }),
      buildGeneratedQuiz({ id: "b", topic: "Closures", kind: "REFORCO", sourceQuizId: "a", attempts: 1, bestScore: 80 }),
      buildGeneratedQuiz({ id: "c", topic: "Arrays" }),
    ];
    const results = [
      buildQuizResult({ id: "1", quizId: "a", correct: false }),
      buildQuizResult({ id: "2", quizId: "a", correct: true }),
      buildQuizResult({ id: "3", quizId: "c", correct: false }),
    ];

    expect(summarizeWeakPoints(quizzes, results)).toEqual([
      { topic: "Arrays", answered: 1, wrong: 1, errorRate: 100, reinforcements: 0 },
      { topic: "Closures", answered: 2, wrong: 1, errorRate: 50, reinforcements: 1 },
    ]);
  });

  it("monta o histórico de ciclos com o quiz de origem", () => {
    const quizzes = [
      buildGeneratedQuiz({ id: "a", title: "Original", attempts: 1, bestScore: 40 }),
      buildGeneratedQuiz({ id: "b", title: "Reforço", kind: "REFORCO", sourceQuizId: "a", attempts: 1, bestScore: 80 }),
      buildGeneratedQuiz({ id: "c", title: "Sem tentativa" }),
    ];

    expect(buildCycleHistory(quizzes).map((row) => [row.title, row.bestScore, row.sourceTitle])).toEqual([
      ["Original", 40, null],
      ["Reforço", 80, "Original"],
    ]);
  });
});
