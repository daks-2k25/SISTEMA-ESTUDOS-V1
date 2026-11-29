import type { ErrorNote } from "@/domain/error-note";
import type { NewFlashcard } from "@/domain/flashcard";

export const ERROR_FLASHCARD_QUESTION = "Qual é o erro e como corrigir?";

export type RankedError = Pick<ErrorNote, "id" | "title" | "category" | "timesRepeated">;

function fencedCode(code: string): string {
  return "```js\n" + code.trim() + "\n```";
}

export function rankFrequentErrors(notes: ErrorNote[], limit: number): RankedError[] {
  return [...notes]
    .sort(
      (first, second) =>
        second.timesRepeated - first.timesRepeated || second.createdAt.getTime() - first.createdAt.getTime(),
    )
    .slice(0, Math.max(limit, 0))
    .map(({ id, title, category, timesRepeated }) => ({ id, title, category, timesRepeated }));
}

export interface ErrorFlashcardDay {
  studyDayId: string;
  moduleTitle: string;
}

export function buildErrorFlashcard(note: ErrorNote, day: ErrorFlashcardDay, now: Date): NewFlashcard {
  const wrong = note.codeWrong?.trim() ? note.codeWrong.trim() : note.title;
  return {
    studyDayId: day.studyDayId,
    moduleTitle: day.moduleTitle,
    question: ERROR_FLASHCARD_QUESTION + "\n\n" + wrong,
    answer: note.description,
    codeExample: note.codeRight?.trim() ? fencedCode(note.codeRight) : null,
    nextReviewAt: now,
  };
}
