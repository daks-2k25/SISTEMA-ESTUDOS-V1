import {
  QUIZ_HISTORY_PROMPT_LENGTH,
  QUIZ_HISTORY_PROMPT_LIMIT,
} from "@/domain/generated-quiz";
import type { Quiz } from "@/domain/quiz";

export function normalizePrompt(prompt: string): string {
  return prompt
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export interface DedupeResult {
  quiz: Quiz | null;
  repeated: number;
}

export function dropRepeatedQuestions(quiz: Quiz, knownPrompts: Set<string>): DedupeResult {
  const seen = new Set(knownPrompts);
  const fresh = quiz.questions.filter((question) => {
    const key = normalizePrompt(question.prompt);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return {
    quiz: fresh.length > 0 ? { ...quiz, questions: fresh } : null,
    repeated: quiz.questions.length - fresh.length,
  };
}

export function collectKnownPrompts(quizzes: Quiz[]): Set<string> {
  return new Set(quizzes.flatMap((quiz) => quiz.questions.map((question) => normalizePrompt(question.prompt))));
}

export function buildQuizHistoryContext(quizzes: Quiz[]): string | null {
  const prompts = quizzes
    .flatMap((quiz) => quiz.questions.map((question) => question.prompt.replace(/\s+/g, " ").trim()))
    .slice(-QUIZ_HISTORY_PROMPT_LIMIT)
    .map((prompt) => "- " + prompt.slice(0, QUIZ_HISTORY_PROMPT_LENGTH));
  if (prompts.length === 0) return null;
  return "Perguntas de quiz que já existem (não repita nem reformule levemente):\n" + prompts.join("\n");
}
