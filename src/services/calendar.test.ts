import { describe, expect, it } from "vitest";
import {
  buildCalendarMonths,
  calculateModuleProgress,
  type CalendarCell,
  type CalendarDayInput,
  type CalendarMonth,
  type ModuleDayInput,
} from "@/services/calendar";

const TIME_ZONE = "America/Sao_Paulo";
const START = Date.UTC(2026, 10, 24);
const NOW = new Date("2026-11-25T15:00:00.000Z");

function buildDays(total: number, completedUntil = 0): CalendarDayInput[] {
  return Array.from({ length: total }, (_, index) => ({
    dayNumber: index + 1,
    scheduledDate: new Date(START + index * 24 * 60 * 60 * 1000),
    isCompleted: index + 1 <= completedUntil,
    moduleTitle: index < 10 ? "Módulo A" : "Módulo B",
  }));
}

function cellOf(month: CalendarMonth, dayOfMonth: number): CalendarCell {
  return month.cells[dayOfMonth - 1];
}

function weekdayColumn(month: CalendarMonth, dayOfMonth: number): number {
  return (month.leadingBlanks + dayOfMonth - 1) % 7;
}

describe("buildCalendarMonths", () => {
  const months = buildCalendarMonths(buildDays(120, 1), NOW, TIME_ZONE);

  it("monta os meses com todas as datas do mês e todos os 120 dias", () => {
    expect(months.map((month) => month.key)).toEqual(["2026-11", "2026-12", "2027-01", "2027-02", "2027-03"]);
    expect(months.map((month) => month.cells.length)).toEqual([30, 31, 31, 28, 31]);
    const tiles = months.flatMap((month) => month.cells.flatMap((cell) => cell.tiles));
    expect(tiles).toHaveLength(120);
  });

  it("coloca cada data na coluna do seu dia da semana real", () => {
    const november = months[0];

    expect(november.leadingBlanks).toBe(0);
    expect(weekdayColumn(november, 27)).toBe(5);
    expect(weekdayColumn(november, 28)).toBe(6);
    expect(months[1].leadingBlanks).toBe(2);
  });

  it("deixa vazias as datas sem dia de estudo", () => {
    expect(cellOf(months[0], 1)).toMatchObject({ tiles: [], state: null, shortDate: "01/11" });
    expect(cellOf(months[0], 24).tiles.map((tile) => tile.dayNumber)).toEqual([1]);
  });

  it("junta na mesma célula os dias de estudo com a mesma data", () => {
    const sameDate = new Date(Date.UTC(2026, 9, 22));
    const [october] = buildCalendarMonths(
      [
        { dayNumber: 1, scheduledDate: sameDate, isCompleted: true, moduleTitle: "A" },
        { dayNumber: 2, scheduledDate: sameDate, isCompleted: true, moduleTitle: "A" },
        { dayNumber: 3, scheduledDate: new Date(Date.UTC(2026, 9, 29)), isCompleted: true, moduleTitle: "A" },
      ],
      NOW,
      TIME_ZONE,
    );

    expect(cellOf(october, 22).tiles.map((tile) => tile.dayNumber)).toEqual([1, 2]);
    expect(cellOf(october, 29).tiles.map((tile) => tile.dayNumber)).toEqual([3]);
    expect(weekdayColumn(october, 22)).toBe(4);
  });

  it("formata o nome do mês em português", () => {
    expect(months[0].label).toBe("novembro de 2026");
    expect(months[4].label).toBe("março de 2027");
  });

  it("classifica concluído, hoje, atrasado e futuro", () => {
    const [november] = buildCalendarMonths(buildDays(5, 0), NOW, TIME_ZONE);

    expect([24, 25, 26, 27, 28].map((date) => cellOf(november, date).state)).toEqual([
      "overdue",
      "today",
      "future",
      "future",
      "future",
    ]);
    expect(cellOf(november, 25).isToday).toBe(true);
  });

  it("mantém o destaque de hoje mesmo quando o dia já foi concluído", () => {
    const [november] = buildCalendarMonths(buildDays(3, 2), NOW, TIME_ZONE);

    expect(cellOf(november, 25).state).toBe("completed");
    expect(cellOf(november, 25).isToday).toBe(true);
  });

  it("dá prioridade ao estado mais urgente quando a célula tem mais de um dia", () => {
    const today = new Date(Date.UTC(2026, 10, 25));
    const [november] = buildCalendarMonths(
      [
        { dayNumber: 1, scheduledDate: today, isCompleted: true, moduleTitle: "A" },
        { dayNumber: 2, scheduledDate: today, isCompleted: false, moduleTitle: "A" },
      ],
      NOW,
      TIME_ZONE,
    );

    expect(cellOf(november, 25).state).toBe("today");
  });
});

function buildModuleDays(total: number, completedUntil = 0): ModuleDayInput[] {
  return buildDays(total, completedUntil).map((day) => ({
    ...day,
    kind: "AULA",
    quizScore: null,
  }));
}

describe("calculateModuleProgress", () => {
  it("agrupa por módulo na ordem dos dias e calcula a porcentagem", () => {
    const progress = calculateModuleProgress(buildModuleDays(20, 4));

    expect(progress.map(({ moduleTitle, completed, total, percentage }) => ({
      moduleTitle,
      completed,
      total,
      percentage,
    }))).toEqual([
      { moduleTitle: "Módulo A", completed: 4, total: 10, percentage: 40 },
      { moduleTitle: "Módulo B", completed: 0, total: 10, percentage: 0 },
    ]);
  });

  it("calcula a média do quiz sem contar as avaliações e compara com a meta de 60", () => {
    const days: ModuleDayInput[] = [
      { dayNumber: 1, isCompleted: true, moduleTitle: "M", kind: "AULA", quizScore: 90 },
      { dayNumber: 2, isCompleted: true, moduleTitle: "M", kind: "AULA", quizScore: null },
      { dayNumber: 3, isCompleted: true, moduleTitle: "M", kind: "AULA", quizScore: 60 },
      { dayNumber: 4, isCompleted: true, moduleTitle: "M", kind: "AVALIACAO", quizScore: 72 },
    ];

    const [module] = calculateModuleProgress(days);

    expect(module.quiz).toEqual({ score: 75, status: "atingido" });
    expect(module.evaluation).toEqual({ score: 72, status: "atingido" });
  });

  it("não mostra avaliação em módulo que não tem dia de avaliação", () => {
    const [module] = calculateModuleProgress(buildModuleDays(3));

    expect(module.evaluation).toBeNull();
    expect(module.quiz).toEqual({ score: null, status: "sem-nota" });
  });

  it("retorna lista vazia sem dias", () => {
    expect(calculateModuleProgress([])).toEqual([]);
  });
});
