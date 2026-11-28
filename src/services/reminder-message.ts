import type { StudyDaySummary } from "@/domain/study-day";

export type ReminderDay = Pick<StudyDaySummary, "dayNumber" | "courseLesson" | "topicTitle" | "kind">;

export interface ReminderMessageInput {
  day: ReminderDay;
  dueFlashcards: number;
  streak: number;
}

function describeToday(day: ReminderDay): string {
  return day.kind === "AULA" && day.courseLesson !== null
    ? "Hoje é a Aula " + day.courseLesson + ": " + day.topicTitle + "."
    : "Hoje é o Dia " + day.dayNumber + ": " + day.topicTitle + ".";
}

export function buildReminderMessage({ day, dueFlashcards, streak }: ReminderMessageInput): string {
  return [
    describeToday(day),
    "Flashcards pendentes: " + dueFlashcards + ".",
    "Streak: " + streak + (streak === 1 ? " dia." : " dias."),
  ].join(" ");
}
