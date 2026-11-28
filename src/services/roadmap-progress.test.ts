import { describe, expect, it } from "vitest";
import {
  calculateRoadmapProgress,
  sectionKeyOf,
  sectionNumberOf,
  type RoadmapDay,
} from "@/services/roadmap-progress";

function day(dayNumber: number, sectionTitle: string, kind: RoadmapDay["kind"], isCompleted = false): RoadmapDay {
  return { dayNumber, sectionTitle, kind, isCompleted };
}

const DAYS: RoadmapDay[] = [
  day(1, "Seção 1 — JavaScript", "AULA", true),
  day(2, "Seção 1 — JavaScript", "AULA", true),
  day(3, "Seção 1 — JavaScript", "AVALIACAO", true),
  day(4, "Seção 2 — HTML, CSS e DOM", "AULA"),
  day(5, "Seção 2 — HTML, CSS e DOM", "REVISAO"),
  day(100, "Trilha de lacunas", "TRILHA", true),
  day(120, "Projeto final", "PROJETO"),
];

describe("sectionNumberOf e sectionKeyOf", () => {
  it("lê o número do início do título da seção", () => {
    expect(sectionNumberOf("Seção 9 — PostgreSQL, RLS e autenticação")).toBe(9);
    expect(sectionNumberOf("Projeto final")).toBeNull();
  });

  it("coloca os dias 100 a 120 na seção final, pelo número do dia", () => {
    expect(sectionKeyOf({ dayNumber: 100, sectionTitle: "Trilha de lacunas" })).toBe("final");
    expect(sectionKeyOf({ dayNumber: 99, sectionTitle: "Seção 9 — PostgreSQL" })).toBe("9");
  });
});

describe("calculateRoadmapProgress", () => {
  const progress = calculateRoadmapProgress(DAYS, 4);
  const byKey = new Map(progress.map((section) => [section.key, section]));

  it("devolve as seções 1 a 9 e a final, nessa ordem", () => {
    expect(progress.map((section) => section.key)).toEqual(["1", "2", "3", "4", "5", "6", "7", "8", "9", "final"]);
  });

  it("conta só os dias de AULA nas seções numeradas", () => {
    expect(byKey.get("1")).toMatchObject({ completed: 2, total: 2, unit: "aulas", isComplete: true, isCurrent: false });
    expect(byKey.get("2")).toMatchObject({ completed: 0, total: 1, firstPendingDayNumber: 4, isCurrent: true });
  });

  it("conta todos os dias de 100 a 120 na seção final", () => {
    expect(byKey.get("final")).toMatchObject({ completed: 1, total: 2, unit: "dias", firstPendingDayNumber: 120 });
  });

  it("não marca como concluída uma seção sem dias", () => {
    expect(byKey.get("3")).toMatchObject({ total: 0, isComplete: false, firstDayNumber: null });
  });
});
