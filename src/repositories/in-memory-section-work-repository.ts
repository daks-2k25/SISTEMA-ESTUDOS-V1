import type { SectionWork, SectionWorkContent, SectionWorkProgress } from "@/domain/section-work";
import type { SectionWorkRepository } from "@/repositories/section-work-repository";

export class InMemorySectionWorkRepository implements SectionWorkRepository {
  private works: SectionWork[];

  constructor(initialWorks: SectionWork[] = []) {
    this.works = initialWorks.map((work) => ({ ...work }));
  }

  async findAll(): Promise<SectionWork[]> {
    return [...this.works].sort((first, second) => first.sectionNumber - second.sectionNumber).map((work) => ({ ...work }));
  }

  async findBySection(sectionNumber: number): Promise<SectionWork | null> {
    const work = this.works.find((item) => item.sectionNumber === sectionNumber);
    return work ? { ...work } : null;
  }

  async upsertContent(content: SectionWorkContent): Promise<void> {
    const existing = this.works.find((item) => item.sectionNumber === content.sectionNumber);
    if (existing) Object.assign(existing, { title: content.title, summary: content.summary });
    else this.works.push({ ...content, repoUrl: null, delivered: false, grade: null });
  }

  async updateProgress(sectionNumber: number, progress: SectionWorkProgress): Promise<SectionWork> {
    const work = this.works.find((item) => item.sectionNumber === sectionNumber);
    if (!work) throw new Error("Trabalho não encontrado: " + sectionNumber);
    Object.assign(work, progress);
    return { ...work };
  }
}

export function buildSectionWork(overrides: Partial<SectionWork> = {}): SectionWork {
  return {
    sectionNumber: 1,
    title: "Trabalho de teste",
    summary: "Resumo.",
    repoUrl: null,
    delivered: false,
    grade: null,
    ...overrides,
  };
}
