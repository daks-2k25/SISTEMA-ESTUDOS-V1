import type { Quiz, QuizQuestion } from "@/domain/quiz";

export function buildQuizQuestion(overrides: Partial<QuizQuestion> = {}): QuizQuestion {
  return {
    id: "q1",
    prompt: "O que uma closure guarda?",
    options: [
      { id: "a", text: "Uma cópia do código" },
      { id: "b", text: "As variáveis do escopo de criação" },
    ],
    kind: "multipla",
    code: null,
    correctOptionId: "b",
    explanation: "A função continua acessando o escopo em que nasceu.",
    hint: null,
    ...overrides,
  };
}

export function buildQuiz(overrides: Partial<Quiz> = {}): Quiz {
  return { title: "Closures", questions: [buildQuizQuestion()], ...overrides };
}
