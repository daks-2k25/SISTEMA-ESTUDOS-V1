import { InvalidInputError, NotFoundError } from "@/domain/errors";
import { MAX_WORK_GRADE, type SectionWork, type SectionWorkProgress } from "@/domain/section-work";
import type { SectionWorkRepository } from "@/repositories/section-work-repository";
import type { StudyDayRepository } from "@/repositories/study-day-repository";
import { sectionWorkedOnDay } from "@/services/section-work-day";

export interface SectionWorkRepositories {
  studyDays: StudyDayRepository;
  sectionWorks: SectionWorkRepository;
}

export async function getSectionWorkForDay(
  repositories: SectionWorkRepositories,
  dayNumber: number,
): Promise<SectionWork | null> {
  const days = await repositories.studyDays.findSummaries();
  const sectionNumber = sectionWorkedOnDay(days, dayNumber);
  return sectionNumber === null ? null : repositories.sectionWorks.findBySection(sectionNumber);
}

export async function getDeliveredSections(repository: SectionWorkRepository): Promise<number[]> {
  const works = await repository.findAll();
  return works.filter((work) => work.delivered).map((work) => work.sectionNumber);
}

function isValidGrade(grade: number | null): boolean {
  return grade === null || (Number.isInteger(grade) && grade >= 0 && grade <= MAX_WORK_GRADE);
}

export async function saveSectionWorkProgress(
  repository: SectionWorkRepository,
  sectionNumber: number,
  progress: SectionWorkProgress,
): Promise<SectionWork> {
  if (!isValidGrade(progress.grade)) throw new InvalidInputError("A nota deve ser um inteiro de 0 a 100");
  const work = await repository.findBySection(sectionNumber);
  if (!work) throw new NotFoundError("Trabalho da seção");
  return repository.updateProgress(sectionNumber, progress);
}
