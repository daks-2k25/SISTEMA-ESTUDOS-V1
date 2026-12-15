export interface CycleLink {
  questionId: string;
  column: string;
}

export interface CycleStatus {
  total: number;
  studied: number;
  removed: number;
  pending: number;
  unlocked: boolean;
}

const DONE_COLUMN = "FEITO";

export function evaluateCycle(wrongQuestionIds: string[], links: CycleLink[]): CycleStatus {
  let studied = 0;
  let removed = 0;
  for (const questionId of wrongQuestionIds) {
    const questionLinks = links.filter((link) => link.questionId === questionId);
    if (questionLinks.length === 0) removed += 1;
    else if (questionLinks.every((link) => link.column === DONE_COLUMN)) studied += 1;
  }
  const total = wrongQuestionIds.length;
  const pending = total - studied - removed;
  return { total, studied, removed, pending, unlocked: total > 0 && pending === 0 };
}
