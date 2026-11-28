import type { SectionWork, SectionWorkContent, SectionWorkProgress } from "@/domain/section-work";

export interface SectionWorkRepository {
  findAll(): Promise<SectionWork[]>;
  findBySection(sectionNumber: number): Promise<SectionWork | null>;
  upsertContent(content: SectionWorkContent): Promise<void>;
  updateProgress(sectionNumber: number, progress: SectionWorkProgress): Promise<SectionWork>;
}
