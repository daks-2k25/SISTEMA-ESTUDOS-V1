export const QUIZ_MODES = ["multipla", "misto"] as const;

export type QuizMode = (typeof QUIZ_MODES)[number];

export const QUIZ_MODE_LABELS: Record<QuizMode, string> = {
  multipla: "Só múltipla escolha",
  misto: "Misto (código e lacuna)",
};

export const QUIZ_COUNT_MIN = 3;
export const QUIZ_COUNT_MAX = 10;
export const QUIZ_COUNT_DEFAULT = 5;

export interface QuizRequestOptions {
  mode: QuizMode;
  count: number;
}

export function clampQuizCount(count: number): number {
  if (!Number.isFinite(count)) return QUIZ_COUNT_DEFAULT;
  return Math.min(Math.max(Math.round(count), QUIZ_COUNT_MIN), QUIZ_COUNT_MAX);
}

export function appendQuizRequest(message: string, options: QuizRequestOptions): string {
  const kind = options.mode === "misto" ? "misto (múltipla escolha, código e lacuna)" : "só múltipla escolha";
  return message + "\n\n[Pedido de quiz: " + clampQuizCount(options.count) + " perguntas, tipo " + kind + "]";
}
