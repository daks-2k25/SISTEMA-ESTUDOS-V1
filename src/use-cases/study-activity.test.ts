import { describe, expect, it } from "vitest";
import { InMemoryStudyActivityRepository } from "@/repositories/in-memory-study-activity-repository";
import { InMemoryStudyDayRepository, buildStudyDay } from "@/repositories/in-memory-study-day-repository";
import {
  calculateStreak,
  recordDayCompletionChange,
  recordFlashcardReview,
  recordStudyMinutes,
} from "@/use-cases/study-activity";

const TIME_ZONE = "America/Sao_Paulo";
const NOW = new Date("2026-12-10T15:00:00.000Z");

describe("atividade de estudo", () => {
  it("soma cada flashcard avaliado e os minutos na data de São Paulo", async () => {
    const repository = new InMemoryStudyActivityRepository();
    const beforeMidnight = new Date("2026-12-11T02:59:00.000Z");

    await recordFlashcardReview(repository, NOW, TIME_ZONE);
    await recordFlashcardReview(repository, beforeMidnight, TIME_ZONE);
    await recordStudyMinutes(repository, 15, NOW, TIME_ZONE);

    expect(await repository.findByDate("2026-12-10")).toEqual({
      date: "2026-12-10",
      flashcardsReviewed: 2,
      minutesLogged: 15,
      dayCompleted: false,
    });
  });

  it("marca e desmarca o dia concluído conforme os dias de estudo", async () => {
    const studyDays = new InMemoryStudyDayRepository([buildStudyDay({ id: "dia-1", isCompleted: true, completedAt: NOW })]);
    const studyActivities = new InMemoryStudyActivityRepository();

    await recordDayCompletionChange({ studyDays, studyActivities }, NOW, TIME_ZONE);
    expect((await studyActivities.findByDate("2026-12-10"))?.dayCompleted).toBe(true);

    await studyDays.updateCompletion("dia-1", { isCompleted: false, completedAt: null });
    await recordDayCompletionChange({ studyDays, studyActivities }, NOW, TIME_ZONE);
    expect((await studyActivities.findByDate("2026-12-10"))?.dayCompleted).toBe(false);
  });

  it("4 cards não cumprem o mínimo e o 5º cumpre", async () => {
    const studyActivities = new InMemoryStudyActivityRepository();
    const repositories = { studyDays: new InMemoryStudyDayRepository(), studyActivities };

    for (let review = 0; review < 4; review += 1) await recordFlashcardReview(studyActivities, NOW, TIME_ZONE);
    expect((await calculateStreak(repositories, NOW, TIME_ZONE)).today.isMet).toBe(false);

    await recordFlashcardReview(studyActivities, NOW, TIME_ZONE);
    const status = await calculateStreak(repositories, NOW, TIME_ZONE);
    expect(status.today.isMet).toBe(true);
    expect(status.streak).toBe(1);
  });
});
