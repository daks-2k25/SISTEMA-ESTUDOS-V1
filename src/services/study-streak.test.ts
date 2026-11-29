import { describe, expect, it } from "vitest";
import type { StudyActivity } from "@/domain/study-activity";
import { buildStudyActivity } from "@/repositories/in-memory-study-activity-repository";
import { buildStreakStatus } from "@/services/study-streak";

const TIME_ZONE = "America/Sao_Paulo";
const NOW = new Date("2026-12-10T15:00:00.000Z");

function reviewed(date: string, flashcardsReviewed: number): StudyActivity {
  return buildStudyActivity({ date, flashcardsReviewed });
}

function streakOf(activities: StudyActivity[], completedAt: Date[] = [], now = NOW): number {
  return buildStreakStatus(activities, completedAt.map((date) => ({ completedAt: date })), now, TIME_ZONE).streak;
}

describe("buildStreakStatus", () => {
  it("conta dias seguidos com pelo menos 5 cards revisados", () => {
    expect(streakOf([reviewed("2026-12-08", 5), reviewed("2026-12-09", 6), reviewed("2026-12-10", 5)])).toBe(3);
  });

  it("não conta um dia com só 4 cards", () => {
    expect(streakOf([reviewed("2026-12-09", 4), reviewed("2026-12-10", 5)])).toBe(1);
  });

  it("conta um dia concluído sem nenhum card revisado", () => {
    const completed = buildStudyActivity({ date: "2026-12-09", dayCompleted: true });

    expect(streakOf([completed, reviewed("2026-12-10", 5)])).toBe(2);
  });

  it("conta as datas reais de conclusão que já existiam antes da atividade", () => {
    const completedAt = [new Date("2026-12-08T22:00:00.000Z"), new Date("2026-12-09T22:00:00.000Z")];

    expect(streakOf([], completedAt)).toBe(2);
  });

  it("não zera durante o dia: hoje sem o mínimo mantém a sequência até ontem", () => {
    const status = buildStreakStatus([reviewed("2026-12-09", 5), reviewed("2026-12-10", 2)], [], NOW, TIME_ZONE);

    expect(status.streak).toBe(1);
    expect(status.today).toEqual({ flashcardsReviewed: 2, requiredFlashcards: 5, dayCompleted: false, isMet: false });
  });

  it("zera quando ontem também ficou sem o mínimo", () => {
    expect(streakOf([reviewed("2026-12-08", 5), reviewed("2026-12-09", 3)])).toBe(0);
  });

  it("usa a data de São Paulo na virada da meia-noite", () => {
    const lateNightInSaoPaulo = new Date("2026-12-11T02:30:00.000Z");
    const status = buildStreakStatus([reviewed("2026-12-10", 5)], [], lateNightInSaoPaulo, TIME_ZONE);

    expect(status.streak).toBe(1);
    expect(status.today.isMet).toBe(true);
  });

  it("marca o mínimo de hoje como cumprido quando um dia foi concluído hoje", () => {
    const status = buildStreakStatus([], [{ completedAt: NOW }], NOW, TIME_ZONE);

    expect(status.today).toMatchObject({ dayCompleted: true, isMet: true });
    expect(status.streak).toBe(1);
  });
});
