import {
  MINIMUM_FLASHCARDS,
  meetsDailyMinimum,
  type DailyMinimum,
  type StudyActivity,
} from "@/domain/study-activity";
import { calendarDateKey } from "@/services/dates";
import { countConsecutiveDays } from "@/services/streak";

export interface StreakStatus {
  streak: number;
  today: DailyMinimum;
}

type CompletedDay = { completedAt: Date | null };

function completionDateKeys(days: CompletedDay[], timeZone: string): string[] {
  return days
    .map((day) => day.completedAt)
    .filter((date): date is Date => date !== null)
    .map((date) => calendarDateKey(date, timeZone));
}

function minimumFor(activity: StudyActivity | undefined, completedToday: boolean): DailyMinimum {
  const flashcardsReviewed = activity?.flashcardsReviewed ?? 0;
  const dayCompleted = completedToday || (activity?.dayCompleted ?? false);
  return {
    flashcardsReviewed,
    requiredFlashcards: MINIMUM_FLASHCARDS,
    dayCompleted,
    isMet: meetsDailyMinimum({ flashcardsReviewed, dayCompleted }),
  };
}

export function buildStreakStatus(
  activities: StudyActivity[],
  days: CompletedDay[],
  now: Date,
  timeZone: string,
): StreakStatus {
  const completedKeys = completionDateKeys(days, timeZone);
  const activeKeys = activities.filter(meetsDailyMinimum).map((activity) => activity.date);
  const todayKey = calendarDateKey(now, timeZone);
  const todayActivity = activities.find((activity) => activity.date === todayKey);

  return {
    streak: countConsecutiveDays(new Set([...completedKeys, ...activeKeys]), todayKey),
    today: minimumFor(todayActivity, completedKeys.includes(todayKey)),
  };
}
