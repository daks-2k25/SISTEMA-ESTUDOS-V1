import type { ActivityIncrement, StudyActivity } from "@/domain/study-activity";

export interface StudyActivityRepository {
  findAll(): Promise<StudyActivity[]>;
  findByDate(date: string): Promise<StudyActivity | null>;
  increment(date: string, amounts: ActivityIncrement): Promise<void>;
  setDayCompleted(date: string, dayCompleted: boolean): Promise<void>;
}
