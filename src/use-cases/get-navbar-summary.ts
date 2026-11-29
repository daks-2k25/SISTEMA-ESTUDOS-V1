import type { DailyMinimum } from "@/domain/study-activity";
import type { FlashcardRepository } from "@/repositories/flashcard-repository";
import type { StudyActivityRepository } from "@/repositories/study-activity-repository";
import type { StudyDayRepository } from "@/repositories/study-day-repository";
import { startOfCalendarDay } from "@/services/dates";
import { calculateProgress, type CourseProgress } from "@/services/progress";
import { buildStreakStatus } from "@/services/study-streak";

export interface NavbarSummary {
  progress: CourseProgress;
  streak: number;
  dailyMinimum: DailyMinimum;
  dueFlashcards: number;
}

interface NavbarRepositories {
  studyDays: StudyDayRepository;
  flashcards: FlashcardRepository;
  studyActivities: StudyActivityRepository;
}

export async function getNavbarSummary(
  repositories: NavbarRepositories,
  now: Date,
  timeZone: string,
): Promise<NavbarSummary> {
  const [days, activities, dueFlashcards] = await Promise.all([
    repositories.studyDays.findSummaries(),
    repositories.studyActivities.findAll(),
    repositories.flashcards.countDue({ now, releasedUntil: startOfCalendarDay(now, timeZone) }),
  ]);

  const streakStatus = buildStreakStatus(activities, days, now, timeZone);

  return {
    progress: calculateProgress(days),
    streak: streakStatus.streak,
    dailyMinimum: streakStatus.today,
    dueFlashcards,
  };
}
