import type { StudyDayRepository } from "@/repositories/study-day-repository";
import { findTodaysDay } from "@/services/day-selection";
import { calculateRoadmapProgress, type RoadmapSectionProgress } from "@/services/roadmap-progress";

export async function getRoadmapProgress(
  repository: StudyDayRepository,
  now: Date,
  timeZone: string,
): Promise<RoadmapSectionProgress[]> {
  const days = await repository.findSummaries();
  const currentDay = findTodaysDay(days, now, timeZone);
  return calculateRoadmapProgress(days, currentDay?.dayNumber ?? null);
}
