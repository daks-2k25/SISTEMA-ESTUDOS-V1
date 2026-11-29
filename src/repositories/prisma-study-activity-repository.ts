import type { PrismaClient, StudyActivity as StudyActivityRow } from "@prisma/client";
import type { ActivityIncrement, StudyActivity } from "@/domain/study-activity";
import type { StudyActivityRepository } from "@/repositories/study-activity-repository";

export function toStudyActivity(row: StudyActivityRow): StudyActivity {
  return {
    date: row.date,
    flashcardsReviewed: row.flashcardsReviewed,
    minutesLogged: row.minutesLogged,
    dayCompleted: row.dayCompleted,
  };
}

export class PrismaStudyActivityRepository implements StudyActivityRepository {
  constructor(private readonly client: PrismaClient) {}

  async findAll(): Promise<StudyActivity[]> {
    const rows = await this.client.studyActivity.findMany({ orderBy: { date: "asc" } });
    return rows.map(toStudyActivity);
  }

  async findByDate(date: string): Promise<StudyActivity | null> {
    const row = await this.client.studyActivity.findUnique({ where: { date } });
    return row ? toStudyActivity(row) : null;
  }

  async increment(date: string, amounts: ActivityIncrement): Promise<void> {
    const flashcardsReviewed = amounts.flashcardsReviewed ?? 0;
    const minutesLogged = amounts.minutesLogged ?? 0;
    await this.client.studyActivity.upsert({
      where: { date },
      create: { date, flashcardsReviewed, minutesLogged },
      update: {
        flashcardsReviewed: { increment: flashcardsReviewed },
        minutesLogged: { increment: minutesLogged },
      },
    });
  }

  async setDayCompleted(date: string, dayCompleted: boolean): Promise<void> {
    await this.client.studyActivity.upsert({
      where: { date },
      create: { date, dayCompleted },
      update: { dayCompleted },
    });
  }
}
