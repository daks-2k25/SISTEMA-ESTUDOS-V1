export const MINIMUM_FLASHCARDS = 5;

export interface StudyActivity {
  date: string;
  flashcardsReviewed: number;
  minutesLogged: number;
  dayCompleted: boolean;
}

export interface ActivityIncrement {
  flashcardsReviewed?: number;
  minutesLogged?: number;
}

export interface DailyMinimum {
  flashcardsReviewed: number;
  requiredFlashcards: number;
  dayCompleted: boolean;
  isMet: boolean;
}

export function meetsDailyMinimum(activity: Pick<StudyActivity, "flashcardsReviewed" | "dayCompleted">): boolean {
  return activity.dayCompleted || activity.flashcardsReviewed >= MINIMUM_FLASHCARDS;
}

export function dailyMinimumLabel(minimum: DailyMinimum): string {
  if (minimum.dayCompleted) return "Dia concluído";
  const reviewed = Math.min(minimum.flashcardsReviewed, minimum.requiredFlashcards);
  return reviewed + "/" + minimum.requiredFlashcards + " cards";
}
