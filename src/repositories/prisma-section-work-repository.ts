import type { PrismaClient, SectionWork as SectionWorkRow } from "@prisma/client";
import type { SectionWork, SectionWorkContent, SectionWorkProgress } from "@/domain/section-work";
import type { SectionWorkRepository } from "@/repositories/section-work-repository";

function toSectionWork(row: SectionWorkRow): SectionWork {
  return {
    sectionNumber: row.sectionNumber,
    title: row.title,
    summary: row.summary,
    repoUrl: row.repoUrl,
    delivered: row.delivered,
    grade: row.grade,
  };
}

export class PrismaSectionWorkRepository implements SectionWorkRepository {
  constructor(private readonly client: PrismaClient) {}

  async findAll(): Promise<SectionWork[]> {
    const rows = await this.client.sectionWork.findMany({ orderBy: { sectionNumber: "asc" } });
    return rows.map(toSectionWork);
  }

  async findBySection(sectionNumber: number): Promise<SectionWork | null> {
    const row = await this.client.sectionWork.findUnique({ where: { sectionNumber } });
    return row ? toSectionWork(row) : null;
  }

  async upsertContent(content: SectionWorkContent): Promise<void> {
    await this.client.sectionWork.upsert({
      where: { sectionNumber: content.sectionNumber },
      create: content,
      update: { title: content.title, summary: content.summary },
    });
  }

  async updateProgress(sectionNumber: number, progress: SectionWorkProgress): Promise<SectionWork> {
    const row = await this.client.sectionWork.update({ where: { sectionNumber }, data: progress });
    return toSectionWork(row);
  }
}
