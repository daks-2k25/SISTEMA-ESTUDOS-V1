import { describe, expect, it } from "vitest";
import type { Quiz } from "@/domain/quiz";
import {
  calculateQuizScore,
  countCorrectAnswers,
  shuffle,
  shuffleQuiz,
} from "@/services/quiz-session";

const QUIZ: Quiz = {
  title: "Teste",
  questions: ["q1", "q2", "q3"].map((id) => ({
    id,
    prompt: "Pergunta " + id,
    options: [
      { id: "a", text: "A" },
      { id: "b", text: "B" },
      { id: "c", text: "C" },
    ],
    kind: "multipla" as const,
    code: null,
    correctOptionId: "a",
    explanation: "Porque sim.",
    hint: null,
  })),
};

function sequence(values: number[]) {
  let index = 0;
  return () => values[index++ % values.length];
}

describe("shuffle", () => {
  it("não muda a lista original e mantém os mesmos itens", () => {
    const items = [1, 2, 3, 4];
    const shuffled = shuffle(items, Math.random);

    expect(items).toEqual([1, 2, 3, 4]);
    expect([...shuffled].sort()).toEqual([1, 2, 3, 4]);
  });

  it("é previsível com uma fonte de aleatoriedade fixa", () => {
    expect(shuffle([1, 2, 3, 4], () => 0)).toEqual([2, 3, 4, 1]);
    expect(shuffle([1, 2, 3, 4], () => 0.999)).toEqual([1, 2, 3, 4]);
  });

  it("embaralha questões e opções sem perder a resposta certa", () => {
    const shuffled = shuffleQuiz(QUIZ, sequence([0, 0.5, 0.9]));

    expect(shuffled.questions.map((question) => question.id).sort()).toEqual(["q1", "q2", "q3"]);
    for (const question of shuffled.questions) {
      expect(question.options.map((option) => option.id).sort()).toEqual(["a", "b", "c"]);
      expect(question.correctOptionId).toBe("a");
    }
  });
});

describe("nota do quiz", () => {
  it("conta acertos e ignora questões sem resposta", () => {
    expect(countCorrectAnswers(QUIZ.questions, { q1: "a", q2: "b" })).toBe(1);
  });

  it("calcula a porcentagem arredondada de 0 a 100", () => {
    expect(calculateQuizScore(2, 3)).toBe(67);
    expect(calculateQuizScore(4, 5)).toBe(80);
    expect(calculateQuizScore(0, 4)).toBe(0);
    expect(calculateQuizScore(5, 5)).toBe(100);
    expect(calculateQuizScore(9, 5)).toBe(100);
    expect(calculateQuizScore(1, 0)).toBe(0);
  });
});
