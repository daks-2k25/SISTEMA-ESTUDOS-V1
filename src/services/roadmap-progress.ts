import { FINAL_SECTION_KEY } from "@/domain/roadmap";
import type { StudyDaySummary } from "@/domain/study-day";

export const FINAL_FIRST_DAY = 100;
export const FINAL_LAST_DAY = 120;
export const SECTION_KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", FINAL_SECTION_KEY];

export type RoadmapDay = Pick<StudyDaySummary, "dayNumber" | "sectionTitle" | "kind" | "isCompleted">;

export interface RoadmapSectionProgress {
  key: string;
  completed: number;
  total: number;
  unit: "aulas" | "dias";
  firstPendingDayNumber: number | null;
  firstDayNumber: number | null;
  isCurrent: boolean;
  isComplete: boolean;
}

export function sectionNumberOf(sectionTitle: string): number | null {
  const match = sectionTitle.match(/^Seção (\d+)\b/);
  return match ? Number(match[1]) : null;
}

export function sectionKeyOf(day: Pick<RoadmapDay, "dayNumber" | "sectionTitle">): string | null {
  if (day.dayNumber >= FINAL_FIRST_DAY && day.dayNumber <= FINAL_LAST_DAY) return FINAL_SECTION_KEY;
  const number = sectionNumberOf(day.sectionTitle);
  return number === null ? null : String(number);
}

export function roadmapAnchor(key: string): string {
  return "secao-" + key;
}

function countedDays(key: string, sectionDays: RoadmapDay[]): RoadmapDay[] {
  return key === FINAL_SECTION_KEY ? sectionDays : sectionDays.filter((day) => day.kind === "AULA");
}

function summarizeSection(key: string, sectionDays: RoadmapDay[], currentDayNumber: number | null): RoadmapSectionProgress {
  const counted = countedDays(key, sectionDays);
  const completed = counted.filter((day) => day.isCompleted).length;
  const firstPending = sectionDays.find((day) => !day.isCompleted);

  return {
    key,
    completed,
    total: counted.length,
    unit: key === FINAL_SECTION_KEY ? "dias" : "aulas",
    firstPendingDayNumber: firstPending?.dayNumber ?? null,
    firstDayNumber: sectionDays[0]?.dayNumber ?? null,
    isCurrent: sectionDays.some((day) => day.dayNumber === currentDayNumber),
    isComplete: counted.length > 0 && completed === counted.length,
  };
}

export function calculateRoadmapProgress(
  days: RoadmapDay[],
  currentDayNumber: number | null,
): RoadmapSectionProgress[] {
  const ordered = [...days].sort((first, second) => first.dayNumber - second.dayNumber);
  return SECTION_KEYS.map((key) =>
    summarizeSection(key, ordered.filter((day) => sectionKeyOf(day) === key), currentDayNumber),
  );
}
