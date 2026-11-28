export const MAX_SECTION_NUMBER = 9;
export const MAX_WORK_GRADE = 100;

export interface SectionWork {
  sectionNumber: number;
  title: string;
  summary: string;
  repoUrl: string | null;
  delivered: boolean;
  grade: number | null;
}

export interface SectionWorkContent {
  sectionNumber: number;
  title: string;
  summary: string;
}

export interface SectionWorkProgress {
  repoUrl: string | null;
  grade: number | null;
  delivered: boolean;
}
