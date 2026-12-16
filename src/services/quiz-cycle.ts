export interface CycleLink {
  questionId: string;
  column: string;
  flashcardId: string | null;
  flashcardPassedAt: Date | null;
  flashcardDismissed: boolean;
}

export interface CycleStatus {
  total: number;
  studied: number;
  removed: number;
  pending: number;
  flashcardsDone: number;
  flashcardsPending: number;
  unlocked: boolean;
}

const DONE_COLUMN = "FEITO";

function hasResolvedFlashcard(link: CycleLink): boolean {
  if (link.flashcardDismissed) return true;
  return link.flashcardId !== null && link.flashcardPassedAt !== null;
}

export function evaluateCycle(wrongQuestionIds: string[], links: CycleLink[]): CycleStatus {
  let studied = 0;
  let removed = 0;
  let flashcardsDone = 0;
  for (const questionId of wrongQuestionIds) {
    const questionLinks = links.filter((link) => link.questionId === questionId);
    if (questionLinks.length === 0) {
      removed += 1;
      continue;
    }
    if (questionLinks.every((link) => link.column === DONE_COLUMN)) studied += 1;
    if (questionLinks.every(hasResolvedFlashcard)) flashcardsDone += 1;
  }
  const total = wrongQuestionIds.length;
  const counted = total - removed;
  const pending = counted - studied;
  const flashcardsPending = counted - flashcardsDone;
  const unlocked = total > 0 && pending === 0 && flashcardsPending === 0;
  return { total, studied, removed, pending, flashcardsDone, flashcardsPending, unlocked };
}
