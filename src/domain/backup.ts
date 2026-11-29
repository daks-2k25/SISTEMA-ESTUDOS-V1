import type { DailyChallenge } from "@/domain/daily-challenge";
import type { ErrorNote } from "@/domain/error-note";
import type { Flashcard } from "@/domain/flashcard";
import type { IdeaCard } from "@/domain/idea";
import type { KanbanCard } from "@/domain/kanban";
import type { Prompt } from "@/domain/prompt";
import type { SectionWork } from "@/domain/section-work";
import type { StudyActivity } from "@/domain/study-activity";
import type { StudyDay } from "@/domain/study-day";

export const BACKUP_VERSION = 5;

export const SUPPORTED_BACKUP_VERSIONS = [1, 2, 3, 4, 5] as const;

export const RESTORE_CONFIRMATION_WORD = "RESTAURAR";

export interface Backup {
  version: typeof BACKUP_VERSION;
  exportedAt: string;
  studyDays: StudyDay[];
  flashcards: Flashcard[];
  challenges: DailyChallenge[];
  kanbanCards: KanbanCard[];
  sectionWorks: SectionWork[];
  studyActivities: StudyActivity[];
  errorNotes: ErrorNote[];
  ideaCards: IdeaCard[];
  prompts: Prompt[];
}

export interface RestorableBackup {
  version: number;
  exportedAt: string;
  studyDays: StudyDay[];
  flashcards: Flashcard[];
  challenges: DailyChallenge[];
  kanbanCards: KanbanCard[] | null;
  sectionWorks: SectionWork[] | null;
  studyActivities: StudyActivity[] | null;
  errorNotes: ErrorNote[] | null;
  ideaCards: IdeaCard[] | null;
  prompts: Prompt[] | null;
}

export interface BackupPreview {
  version: number;
  exportedAt: string;
  studyDays: number;
  notes: number;
  flashcards: number;
  challenges: number;
  kanbanCards: number | null;
  sectionWorks: number | null;
  studyActivities: number | null;
  errorNotes: number | null;
  ideaCards: number | null;
  prompts: number | null;
}
