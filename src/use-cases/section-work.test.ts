import { describe, expect, it } from "vitest";
import { InvalidInputError, NotFoundError } from "@/domain/errors";
import {
  InMemorySectionWorkRepository,
  buildSectionWork,
} from "@/repositories/in-memory-section-work-repository";
import {
  InMemoryStudyDayRepository,
  buildStudyDay,
} from "@/repositories/in-memory-study-day-repository";
import { sectionWorkDays } from "@/services/section-work-day";
import {
  getDeliveredSections,
  getSectionWorkForDay,
  saveSectionWorkProgress,
} from "@/use-cases/section-work";

const DAYS = [
  buildStudyDay({ dayNumber: 17, sectionTitle: "Seção 1 — JavaScript", kind: "AULA" }),
  buildStudyDay({ dayNumber: 18, sectionTitle: "Seção 1 — JavaScript", kind: "REVISAO" }),
  buildStudyDay({ dayNumber: 38, sectionTitle: "Seção 3 — TypeScript", kind: "AULA" }),
  buildStudyDay({ dayNumber: 39, sectionTitle: "Seção 3 — TypeScript", kind: "AVALIACAO" }),
  buildStudyDay({ dayNumber: 105, sectionTitle: "Trilha de lacunas", kind: "TRILHA" }),
];

function createRepositories() {
  return {
    studyDays: new InMemoryStudyDayRepository(DAYS),
    sectionWorks: new InMemorySectionWorkRepository([
      buildSectionWork({ sectionNumber: 1, title: "Forca" }),
      buildSectionWork({ sectionNumber: 3, title: "Biblioteca", delivered: true }),
    ]),
  };
}

describe("sectionWorkDays", () => {
  it("usa o dia de revisão e, sem ele, o último dia da seção", () => {
    expect([...sectionWorkDays(DAYS).entries()]).toEqual([
      [1, 18],
      [3, 39],
    ]);
  });
});

describe("trabalho da seção", () => {
  it("mostra o trabalho só no dia certo da seção", async () => {
    const repositories = createRepositories();

    expect((await getSectionWorkForDay(repositories, 18))?.title).toBe("Forca");
    expect((await getSectionWorkForDay(repositories, 39))?.title).toBe("Biblioteca");
    expect(await getSectionWorkForDay(repositories, 17)).toBeNull();
    expect(await getSectionWorkForDay(repositories, 105)).toBeNull();
  });

  it("lista as seções com trabalho entregue", async () => {
    expect(await getDeliveredSections(createRepositories().sectionWorks)).toEqual([3]);
  });

  it("salva link, nota e entrega", async () => {
    const { sectionWorks } = createRepositories();

    const saved = await saveSectionWorkProgress(sectionWorks, 1, {
      repoUrl: "https://github.com/dev/forca",
      grade: 90,
      delivered: true,
    });

    expect(saved).toMatchObject({ repoUrl: "https://github.com/dev/forca", grade: 90, delivered: true });
  });

  it("recusa nota inválida e seção inexistente", async () => {
    const { sectionWorks } = createRepositories();

    await expect(
      saveSectionWorkProgress(sectionWorks, 1, { repoUrl: null, grade: 101, delivered: false }),
    ).rejects.toBeInstanceOf(InvalidInputError);
    await expect(
      saveSectionWorkProgress(sectionWorks, 7, { repoUrl: null, grade: null, delivered: false }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});
