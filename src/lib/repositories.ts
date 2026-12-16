import { prisma } from "@/lib/prisma";
import { PrismaStudyDayRepository } from "@/repositories/prisma-study-day-repository";
import { PrismaFlashcardRepository } from "@/repositories/prisma-flashcard-repository";
import { PrismaDailyChallengeRepository } from "@/repositories/prisma-daily-challenge-repository";
import { PrismaKanbanCardRepository } from "@/repositories/prisma-kanban-card-repository";
import { PrismaKanbanColumnRepository } from "@/repositories/prisma-kanban-column-repository";
import { PrismaSectionWorkRepository } from "@/repositories/prisma-section-work-repository";
import { PrismaLoginAttemptRepository } from "@/repositories/prisma-login-attempt-repository";
import { PrismaStudyActivityRepository } from "@/repositories/prisma-study-activity-repository";
import { PrismaBackupRestorer } from "@/repositories/prisma-backup-restorer";
import { PrismaErrorNoteRepository } from "@/repositories/prisma-error-note-repository";
import { PrismaIdeaCardRepository } from "@/repositories/prisma-idea-card-repository";
import { PrismaChatAssistantRepository } from "@/repositories/prisma-chat-assistant-repository";
import { PrismaChatThreadRepository } from "@/repositories/prisma-chat-thread-repository";
import { PrismaChatUsageRepository } from "@/repositories/prisma-chat-usage-repository";
import { PrismaGeneratedQuizRepository, PrismaQuizErrorLinkRepository } from "@/repositories/prisma-generated-quiz-repositories";
import { PrismaPromptRepository } from "@/repositories/prisma-prompt-repository";

export const studyDayRepository = new PrismaStudyDayRepository(prisma);
export const flashcardRepository = new PrismaFlashcardRepository(prisma);
export const dailyChallengeRepository = new PrismaDailyChallengeRepository(
  prisma,
);
export const loginAttemptRepository = new PrismaLoginAttemptRepository(prisma);
export const kanbanCardRepository = new PrismaKanbanCardRepository(prisma);
export const kanbanColumnRepository = new PrismaKanbanColumnRepository(prisma);
export const sectionWorkRepository = new PrismaSectionWorkRepository(prisma);
export const studyActivityRepository = new PrismaStudyActivityRepository(prisma);
export const backupRestorer = new PrismaBackupRestorer(prisma);
export const errorNoteRepository = new PrismaErrorNoteRepository(prisma);
export const ideaCardRepository = new PrismaIdeaCardRepository(prisma);
export const promptRepository = new PrismaPromptRepository(prisma);
export const chatAssistantRepository = new PrismaChatAssistantRepository(prisma);
export const chatThreadRepository = new PrismaChatThreadRepository(prisma);
export const chatUsageRepository = new PrismaChatUsageRepository(prisma);
export const generatedQuizRepository = new PrismaGeneratedQuizRepository(prisma);
export const quizErrorLinkRepository = new PrismaQuizErrorLinkRepository(prisma);
