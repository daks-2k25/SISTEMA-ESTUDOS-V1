import { prisma } from "@/lib/prisma";
import { PrismaStudyDayRepository } from "@/repositories/prisma-study-day-repository";
import { PrismaFlashcardRepository } from "@/repositories/prisma-flashcard-repository";
import { PrismaDailyChallengeRepository } from "@/repositories/prisma-daily-challenge-repository";
import { PrismaKanbanCardRepository } from "@/repositories/prisma-kanban-card-repository";
import { PrismaSectionWorkRepository } from "@/repositories/prisma-section-work-repository";
import { PrismaLoginAttemptRepository } from "@/repositories/prisma-login-attempt-repository";
import { PrismaStudyActivityRepository } from "@/repositories/prisma-study-activity-repository";
import { PrismaBackupRestorer } from "@/repositories/prisma-backup-restorer";
import { PrismaErrorNoteRepository } from "@/repositories/prisma-error-note-repository";
import { PrismaIdeaCardRepository } from "@/repositories/prisma-idea-card-repository";
import { PrismaPromptRepository } from "@/repositories/prisma-prompt-repository";

export const studyDayRepository = new PrismaStudyDayRepository(prisma);
export const flashcardRepository = new PrismaFlashcardRepository(prisma);
export const dailyChallengeRepository = new PrismaDailyChallengeRepository(
  prisma,
);
export const loginAttemptRepository = new PrismaLoginAttemptRepository(prisma);
export const kanbanCardRepository = new PrismaKanbanCardRepository(prisma);
export const sectionWorkRepository = new PrismaSectionWorkRepository(prisma);
export const studyActivityRepository = new PrismaStudyActivityRepository(prisma);
export const backupRestorer = new PrismaBackupRestorer(prisma);
export const errorNoteRepository = new PrismaErrorNoteRepository(prisma);
export const ideaCardRepository = new PrismaIdeaCardRepository(prisma);
export const promptRepository = new PrismaPromptRepository(prisma);
