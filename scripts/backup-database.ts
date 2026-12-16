import "../prisma/env-setup";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { prisma } from "@/lib/prisma";
import { PrismaChatAssistantRepository } from "@/repositories/prisma-chat-assistant-repository";
import { PrismaChatThreadRepository } from "@/repositories/prisma-chat-thread-repository";
import { PrismaGeneratedQuizRepository, PrismaQuizErrorLinkRepository } from "@/repositories/prisma-generated-quiz-repositories";
import { PrismaDailyChallengeRepository } from "@/repositories/prisma-daily-challenge-repository";
import { PrismaErrorNoteRepository } from "@/repositories/prisma-error-note-repository";
import { PrismaFlashcardRepository } from "@/repositories/prisma-flashcard-repository";
import { PrismaIdeaCardRepository } from "@/repositories/prisma-idea-card-repository";
import { PrismaKanbanCardRepository } from "@/repositories/prisma-kanban-card-repository";
import { PrismaKanbanColumnRepository } from "@/repositories/prisma-kanban-column-repository";
import { PrismaPromptRepository } from "@/repositories/prisma-prompt-repository";
import { PrismaSectionWorkRepository } from "@/repositories/prisma-section-work-repository";
import { PrismaStudyActivityRepository } from "@/repositories/prisma-study-activity-repository";
import { PrismaStudyDayRepository } from "@/repositories/prisma-study-day-repository";
import { backupFileName, exportBackup } from "@/use-cases/export-backup";

const BACKUP_FOLDER = "backups";

async function main(): Promise<void> {
  const now = new Date();
  const backup = await exportBackup(
    {
      studyDays: new PrismaStudyDayRepository(prisma),
      flashcards: new PrismaFlashcardRepository(prisma),
      challenges: new PrismaDailyChallengeRepository(prisma),
      kanbanCards: new PrismaKanbanCardRepository(prisma),

      kanbanColumns: new PrismaKanbanColumnRepository(prisma),
      sectionWorks: new PrismaSectionWorkRepository(prisma),
      studyActivities: new PrismaStudyActivityRepository(prisma),
      errorNotes: new PrismaErrorNoteRepository(prisma),
      ideaCards: new PrismaIdeaCardRepository(prisma),
      prompts: new PrismaPromptRepository(prisma),
      chatAssistants: new PrismaChatAssistantRepository(prisma),
      chatThreads: new PrismaChatThreadRepository(prisma),
      generatedQuizzes: new PrismaGeneratedQuizRepository(prisma),
      quizErrorLinks: new PrismaQuizErrorLinkRepository(prisma),
    },
    now,
  );

  mkdirSync(BACKUP_FOLDER, { recursive: true });
  const filePath = join(BACKUP_FOLDER, backupFileName(now));
  writeFileSync(filePath, JSON.stringify(backup, null, 2));

  console.log(
    "Backup salvo em " + filePath + ":",
    backup.studyDays.length + " dias,",
    backup.flashcards.length + " flashcards,",
    backup.challenges.length + " desafios,",
    backup.kanbanCards.length + " cards do kanban,",
    backup.sectionWorks.length + " trabalhos de seção.",
  );
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
