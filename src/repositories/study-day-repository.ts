import type {
  ChecklistTask,
  DayReflection,
  NewStudyDay,
  ScheduledDateUpdate,
  StudyDay,
  StudyDaySummary,
  StudyDayWithRelations,
} from "@/domain/study-day";
import type { Quiz } from "@/domain/quiz";

export interface CompletionUpdate {
  isCompleted: boolean;
  completedAt: Date | null;
}

export interface StudyDayRepository {
  count(): Promise<number>;
  findById(id: string): Promise<StudyDay | null>;
  findByDayNumber(dayNumber: number): Promise<StudyDayWithRelations | null>;
  findAll(): Promise<StudyDay[]>;
  findSummaries(): Promise<StudyDaySummary[]>;
  upsertByDayNumber(data: NewStudyDay): Promise<StudyDay>;
  updateChecklist(id: string, tasks: ChecklistTask[]): Promise<StudyDay>;
  updateNotes(id: string, notes: string): Promise<StudyDay>;
  updateReflection(id: string, reflection: DayReflection): Promise<StudyDay>;
  addMinutesStudied(id: string, minutes: number): Promise<StudyDay>;
  updateCompletion(id: string, update: CompletionUpdate): Promise<StudyDay>;
  updateScheduledDates(updates: ScheduledDateUpdate[]): Promise<void>;
  findWithQuiz(): Promise<StudyDay[]>;
  updateQuizContent(id: string, quiz: Quiz | null): Promise<void>;
}
