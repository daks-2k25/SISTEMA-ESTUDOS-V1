import { describe, expect, it } from "vitest";
import { QUIZ_IMPORT_EXAMPLE, parseQuizImport } from "@/services/quiz-import";

function quizFor(courseLesson: number, overrides: Record<string, unknown> = {}) {
  return {
    courseLesson,
    title: "Quiz da aula " + courseLesson,
    questions: [
      {
        id: "q1",
        prompt: "Quanto é 1 + 1?",
        options: [
          { id: "a", text: "1" },
          { id: "b", text: "2" },
        ],
        correctOptionId: "b",
        explanation: "Soma simples.",
      },
    ],
    ...overrides,
  };
}

describe("parseQuizImport", () => {
  it("aceita o exemplo da tela", () => {
    const result = parseQuizImport(QUIZ_IMPORT_EXAMPLE);

    expect(result.errors).toEqual([]);
    expect(result.quizzes[0]).toMatchObject({ position: 1, courseLesson: 7 });
    expect(result.quizzes[0].quiz.questions[0].hint).toBe("Pense em um contador que lembra o último valor.");
  });

  it("aceita uma lista e deixa a dica ausente como null", () => {
    const result = parseQuizImport(JSON.stringify([quizFor(1), quizFor(2)]));

    expect(result.quizzes.map((item) => item.courseLesson)).toEqual([1, 2]);
    expect(result.quizzes[0].quiz.questions[0].hint).toBeNull();
    expect(result.quizzes[0].quiz).not.toHaveProperty("courseLesson");
  });

  it("recusa texto que não é JSON", () => {
    expect(parseQuizImport("{ quiz").errors).toEqual([{ position: 0, message: "O texto não é um JSON válido." }]);
  });

  it("aponta a resposta correta que não existe entre as opções", () => {
    const broken = quizFor(3);
    broken.questions[0].correctOptionId = "z";

    expect(parseQuizImport(JSON.stringify(broken)).errors).toEqual([
      { position: 1, message: "questão 1, correctOptionId: correctOptionId não corresponde a nenhuma opção" },
    ]);
  });

  it("lista erros em português por quiz, mantendo os válidos", () => {
    const missingPrompt = quizFor(4, {
      questions: [{ id: "q1", options: [{ id: "a", text: "x" }], correctOptionId: "a", explanation: "e" }],
    });
    const result = parseQuizImport(JSON.stringify([quizFor(1), missingPrompt, { title: "Sem aula" }]));

    expect(result.quizzes).toHaveLength(1);
    expect(result.errors.map((error) => error.position)).toEqual([2, 2, 3, 3]);
    expect(result.errors[0].message).toBe("questão 1, prompt: o enunciado precisa ser um texto");
    expect(result.errors[1].message).toBe("questão 1, options: precisa de pelo menos 2 opções");
    expect(result.errors.map((error) => error.message).join(" ")).not.toMatch(/invalid|expected|received/i);
  });

  it("recusa a mesma aula duas vezes no mesmo arquivo", () => {
    const result = parseQuizImport(JSON.stringify([quizFor(5), quizFor(5)]));

    expect(result.quizzes).toHaveLength(1);
    expect(result.errors).toEqual([{ position: 2, message: "a aula 5 aparece mais de uma vez" }]);
  });
});
