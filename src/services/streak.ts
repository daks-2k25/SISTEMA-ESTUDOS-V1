import { calendarDateKey, previousDateKey } from "@/services/dates";

export function countConsecutiveDays(dateKeys: ReadonlySet<string>, todayKey: string): number {
  let cursor = dateKeys.has(todayKey) ? todayKey : previousDateKey(todayKey);
  let streak = 0;

  while (dateKeys.has(cursor)) {
    streak += 1;
    cursor = previousDateKey(cursor);
  }

  return streak;
}

export function calculateStreak(dates: Date[], now: Date, timeZone: string): number {
  const dateKeys = new Set(dates.map((date) => calendarDateKey(date, timeZone)));
  return countConsecutiveDays(dateKeys, calendarDateKey(now, timeZone));
}
