import type { ActivityIncrement, StudyActivity } from "@/domain/study-activity";
import type { StudyActivityRepository } from "@/repositories/study-activity-repository";

function emptyActivity(date: string): StudyActivity {
  return { date, flashcardsReviewed: 0, minutesLogged: 0, dayCompleted: false };
}

export class InMemoryStudyActivityRepository implements StudyActivityRepository {
  private activities: Map<string, StudyActivity>;

  constructor(initialActivities: StudyActivity[] = []) {
    this.activities = new Map(initialActivities.map((activity) => [activity.date, { ...activity }]));
  }

  async findAll(): Promise<StudyActivity[]> {
    return [...this.activities.values()].map((activity) => ({ ...activity }));
  }

  async findByDate(date: string): Promise<StudyActivity | null> {
    const activity = this.activities.get(date);
    return activity ? { ...activity } : null;
  }

  async increment(date: string, amounts: ActivityIncrement): Promise<void> {
    const activity = this.activities.get(date) ?? emptyActivity(date);
    this.activities.set(date, {
      ...activity,
      flashcardsReviewed: activity.flashcardsReviewed + (amounts.flashcardsReviewed ?? 0),
      minutesLogged: activity.minutesLogged + (amounts.minutesLogged ?? 0),
    });
  }

  async setDayCompleted(date: string, dayCompleted: boolean): Promise<void> {
    this.activities.set(date, { ...(this.activities.get(date) ?? emptyActivity(date)), dayCompleted });
  }
}

export function buildStudyActivity(overrides: Partial<StudyActivity> = {}): StudyActivity {
  return { ...emptyActivity("2026-12-10"), ...overrides };
}
