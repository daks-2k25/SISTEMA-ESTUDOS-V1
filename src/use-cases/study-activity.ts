import type { StudyActivityRepository } from "@/repositories/study-activity-repository";
import type { StudyDayRepository } from "@/repositories/study-day-repository";
import { calendarDateKey } from "@/services/dates";
import { buildStreakStatus, type StreakStatus } from "@/services/study-streak";

export interface StudyActivityRepositories {
  studyDays: StudyDayRepository;
  studyActivities: StudyActivityRepository;
}

export async function recordFlashcardReview(
  repository: StudyActivityRepository,
  now: Date,
  timeZone: string,
): Promise<void> {
  await repository.increment(calendarDateKey(now, timeZone), { flashcardsReviewed: 1 });
}

export async function recordStudyMinutes(
  repository: StudyActivityRepository,
  minutes: number,
  now: Date,
  timeZone: string,
): Promise<void> {
  await repository.increment(calendarDateKey(now, timeZone), { minutesLogged: minutes });
}

export async function recordDayCompletionChange(
  repositories: StudyActivityRepositories,
  changedAt: Date,
  timeZone: string,
): Promise<void> {
  const dateKey = calendarDateKey(changedAt, timeZone);
  const days = await repositories.studyDays.findSummaries();
  const anyCompleted = days.some(
    (day) => day.completedAt !== null && calendarDateKey(day.completedAt, timeZone) === dateKey,
  );
  await repositories.studyActivities.setDayCompleted(dateKey, anyCompleted);
}

export async function calculateStreak(
  repositories: StudyActivityRepositories,
  now: Date,
  timeZone: string,
): Promise<StreakStatus> {
  const [activities, days] = await Promise.all([
    repositories.studyActivities.findAll(),
    repositories.studyDays.findSummaries(),
  ]);
  return buildStreakStatus(activities, days, now, timeZone);
}
