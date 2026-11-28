import type { StudyDaySummary } from "@/domain/study-day";
import { sectionNumberOf } from "@/services/roadmap-progress";

export type WorkDayCandidate = Pick<StudyDaySummary, "dayNumber" | "sectionTitle" | "kind">;

function workDayOf(sectionDays: WorkDayCandidate[]): number {
  const review = sectionDays.find((day) => day.kind === "REVISAO");
  return (review ?? sectionDays[sectionDays.length - 1]).dayNumber;
}

export function sectionWorkDays(days: WorkDayCandidate[]): Map<number, number> {
  const ordered = [...days].sort((first, second) => first.dayNumber - second.dayNumber);
  const bySection = new Map<number, WorkDayCandidate[]>();
  for (const day of ordered) {
    const section = sectionNumberOf(day.sectionTitle);
    if (section !== null) bySection.set(section, [...(bySection.get(section) ?? []), day]);
  }
  return new Map([...bySection.entries()].map(([section, sectionDays]) => [section, workDayOf(sectionDays)]));
}

export function sectionWorkedOnDay(days: WorkDayCandidate[], dayNumber: number): number | null {
  const entry = [...sectionWorkDays(days).entries()].find(([, workDay]) => workDay === dayNumber);
  return entry ? entry[0] : null;
}
