import type { DailyChallenge } from "@/domain/daily-challenge";
import type { Flashcard } from "@/domain/flashcard";
import type { KanbanCard } from "@/domain/kanban";
import type { SectionWork } from "@/domain/section-work";
import type { StudyDay } from "@/domain/study-day";
import type { DailyChallengeRepository } from "@/repositories/daily-challenge-repository";
import type { FlashcardRepository } from "@/repositories/flashcard-repository";
import type { KanbanCardRepository } from "@/repositories/kanban-card-repository";
import type { SectionWorkRepository } from "@/repositories/section-work-repository";
import type { StudyDayRepository } from "@/repositories/study-day-repository";

export interface BackupRepositories {
  studyDays: StudyDayRepository;
  flashcards: FlashcardRepository;
  challenges: DailyChallengeRepository;
  kanbanCards: KanbanCardRepository;
  sectionWorks: SectionWorkRepository;
}

export interface Backup {
  version: 2;
  exportedAt: string;
  studyDays: StudyDay[];
  flashcards: Flashcard[];
  challenges: DailyChallenge[];
  kanbanCards: KanbanCard[];
  sectionWorks: SectionWork[];
}

export async function exportBackup(
  repositories: BackupRepositories,
  now: Date,
): Promise<Backup> {
  const [studyDays, flashcards, challenges, kanbanCards, sectionWorks] = await Promise.all([
    repositories.studyDays.findAll(),
    repositories.flashcards.findAll(),
    repositories.challenges.findAll(),
    repositories.kanbanCards.findAll(),
    repositories.sectionWorks.findAll(),
  ]);

  return { version: 2, exportedAt: now.toISOString(), studyDays, flashcards, challenges, kanbanCards, sectionWorks };
}

export function backupFileName(now: Date): string {
  return "devjr120-backup-" + now.toISOString().slice(0, 19).replaceAll(":", "-") + ".json";
}
