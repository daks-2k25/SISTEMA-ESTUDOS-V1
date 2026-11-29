import type { ErrorNoteRepository } from "@/repositories/error-note-repository";
import type { FlashcardRepository } from "@/repositories/flashcard-repository";
import type { StudyActivityRepository } from "@/repositories/study-activity-repository";
import type { StudyDayRepository } from "@/repositories/study-day-repository";
import { buildCourseSummary } from "@/services/course-summary";
import { startOfCalendarDay } from "@/services/dates";
import { rankFrequentErrors } from "@/services/error-notes";
import { buildStreakStatus } from "@/services/study-streak";
import { FREQUENT_ERRORS_LIMIT } from "@/domain/error-note";

export interface CourseSummaryRepositories {
  studyDays: StudyDayRepository;
  flashcards: FlashcardRepository;
  studyActivities: StudyActivityRepository;
  errorNotes: ErrorNoteRepository;
}

function formatShortDate(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("pt-BR", { timeZone }).format(date);
}

export async function getCourseSummary(
  repositories: CourseSummaryRepositories,
  now: Date,
  timeZone: string,
): Promise<string> {
  const startOfToday = startOfCalendarDay(now, timeZone);
  const [days, activities, errorNotes, dueFlashcards, overdueFlashcards] = await Promise.all([
    repositories.studyDays.findAll(),
    repositories.studyActivities.findAll(),
    repositories.errorNotes.findAll(),
    repositories.flashcards.countDue({ now, releasedUntil: startOfToday }),
    repositories.flashcards.countDue({ now: startOfToday, releasedUntil: startOfToday }),
  ]);

  return buildCourseSummary({
    days,
    dateLabel: formatShortDate(now, timeZone),
    dueFlashcards,
    overdueFlashcards,
    streak: buildStreakStatus(activities, days, now, timeZone).streak,
    frequentErrors: rankFrequentErrors(errorNotes, FREQUENT_ERRORS_LIMIT),
  });
}
