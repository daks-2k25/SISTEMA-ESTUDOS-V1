import type { GeneratedQuiz, QuizQuestionResult } from "@/domain/generated-quiz";

export interface WeakPoint {
  topic: string;
  answered: number;
  wrong: number;
  errorRate: number;
  reinforcements: number;
}

export interface CycleRow {
  quizId: string;
  title: string;
  kind: GeneratedQuiz["kind"];
  attempts: number;
  bestScore: number | null;
  sourceTitle: string | null;
}

export function summarizeWeakPoints(quizzes: GeneratedQuiz[], results: QuizQuestionResult[]): WeakPoint[] {
  const topicByQuiz = new Map(quizzes.map((quiz) => [quiz.id, quiz.topic]));
  const stats = new Map<string, WeakPoint>();

  for (const result of results) {
    const topic = topicByQuiz.get(result.quizId);
    if (!topic) continue;
    const current = stats.get(topic) ?? { topic, answered: 0, wrong: 0, errorRate: 0, reinforcements: 0 };
    current.answered += 1;
    if (!result.correct) current.wrong += 1;
    stats.set(topic, current);
  }
  for (const quiz of quizzes) {
    const current = stats.get(quiz.topic);
    if (current && quiz.kind === "REFORCO") current.reinforcements += 1;
  }

  return [...stats.values()]
    .map((point) => ({ ...point, errorRate: Math.round((point.wrong / point.answered) * 100) }))
    .filter((point) => point.wrong > 0)
    .sort((first, second) => second.errorRate - first.errorRate || second.wrong - first.wrong);
}

export function buildCycleHistory(quizzes: GeneratedQuiz[]): CycleRow[] {
  const titleById = new Map(quizzes.map((quiz) => [quiz.id, quiz.title]));
  return quizzes
    .filter((quiz) => quiz.attempts > 0)
    .map((quiz) => ({
      quizId: quiz.id,
      title: quiz.title,
      kind: quiz.kind,
      attempts: quiz.attempts,
      bestScore: quiz.bestScore,
      sourceTitle: quiz.sourceQuizId ? (titleById.get(quiz.sourceQuizId) ?? null) : null,
    }));
}
