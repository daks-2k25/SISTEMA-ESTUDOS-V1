import type { Quiz, QuizQuestion } from "@/domain/quiz";
import { MAX_QUIZ_SCORE } from "@/services/quiz";

export type RandomSource = () => number;

export type QuizAnswers = Record<string, string>;

export function shuffle<Item>(items: readonly Item[], random: RandomSource): Item[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

export function shuffleQuiz(quiz: Quiz, random: RandomSource): Quiz {
  return {
    ...quiz,
    questions: shuffle(quiz.questions, random).map((question) => ({
      ...question,
      options: shuffle(question.options, random),
    })),
  };
}

export function isCorrectAnswer(question: QuizQuestion, optionId: string): boolean {
  return question.correctOptionId === optionId;
}

export function countCorrectAnswers(questions: QuizQuestion[], answers: QuizAnswers): number {
  return questions.filter((question) => isCorrectAnswer(question, answers[question.id] ?? "")).length;
}

export function calculateQuizScore(correct: number, total: number): number {
  if (total <= 0) return 0;
  const bounded = Math.min(Math.max(correct, 0), total);
  return Math.round((bounded / total) * MAX_QUIZ_SCORE);
}
