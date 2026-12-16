import type { Prisma, PrismaClient } from "@prisma/client";
import type { RestorableBackup } from "@/domain/backup";
import type { ErrorNote } from "@/domain/error-note";
import type { GeneratedQuiz } from "@/domain/generated-quiz";
import type { KanbanCard } from "@/domain/kanban";
import type { StudyDay } from "@/domain/study-day";
import { serializeChecklist, serializeQuiz, serializeStringList } from "@/lib/json-mappers";
import type { BackupRestorer } from "@/repositories/backup-restorer";

type Transaction = Prisma.TransactionClient;

const TRANSACTION_OPTIONS = { maxWait: 10_000, timeout: 60_000 };

function toStudyDayRow(day: StudyDay): Prisma.StudyDayCreateManyInput {
  return {
    ...day,
    keyTakeaways: serializeStringList(day.keyTakeaways),
    checklistTasks: serializeChecklist(day.checklistTasks),
    quizContent: serializeQuiz(day.quizContent),
  };
}

function toKanbanCardRow(card: KanbanCard): Prisma.KanbanCardCreateManyInput {
  const { origin, ...fields } = card;
  return { ...fields, studyDayId: origin?.studyDayId ?? null, sourceLesson: origin?.sourceLesson ?? null };
}

function toErrorNoteRow(note: ErrorNote): Prisma.ErrorNoteCreateManyInput {
  return {
    id: note.id,
    studyDayId: note.studyDayId,
    courseLesson: note.courseLesson,
    title: note.title,
    description: note.description,
    category: note.category,
    codeWrong: note.codeWrong,
    codeRight: note.codeRight,
    timesRepeated: note.timesRepeated,
    flashcardId: note.flashcardId,
    createdAt: note.createdAt,
  };
}

function toGeneratedQuizRow(quiz: GeneratedQuiz): Prisma.GeneratedQuizCreateManyInput {
  const { quiz: content, ...fields } = quiz;
  return { ...fields, content: serializeQuiz(content) ?? "" };
}

async function clearTables(tx: Transaction, backup: RestorableBackup): Promise<void> {
  if (backup.errorNotes) await tx.errorNote.deleteMany();
  await tx.flashcard.deleteMany();
  await tx.dailyChallenge.deleteMany();
  if (backup.kanbanCards) await tx.kanbanCard.deleteMany();
  if (backup.kanbanColumns) await tx.kanbanColumn.deleteMany();
  await tx.studyDay.deleteMany();
  if (backup.sectionWorks) await tx.sectionWork.deleteMany();
  if (backup.studyActivities) await tx.studyActivity.deleteMany();
  if (backup.ideaCards) await tx.ideaCard.deleteMany();
  if (backup.prompts) await tx.prompt.deleteMany();
  if (backup.generatedQuizzes) await tx.generatedQuiz.deleteMany();
  if (backup.chatThreads) await tx.chatThread.deleteMany();
  if (backup.chatAssistants) await tx.chatAssistant.deleteMany();
}

async function insertRows(tx: Transaction, backup: RestorableBackup): Promise<void> {
  await tx.studyDay.createMany({ data: backup.studyDays.map(toStudyDayRow) });
  await tx.flashcard.createMany({ data: backup.flashcards });
  await tx.dailyChallenge.createMany({ data: backup.challenges });
  if (backup.kanbanColumns) await tx.kanbanColumn.createMany({ data: backup.kanbanColumns });
  if (backup.kanbanCards) await tx.kanbanCard.createMany({ data: backup.kanbanCards.map(toKanbanCardRow) });
  if (backup.sectionWorks) await tx.sectionWork.createMany({ data: backup.sectionWorks });
  if (backup.studyActivities) await tx.studyActivity.createMany({ data: backup.studyActivities });
  if (backup.errorNotes) await tx.errorNote.createMany({ data: backup.errorNotes.map(toErrorNoteRow) });
  if (backup.ideaCards) await tx.ideaCard.createMany({ data: backup.ideaCards });
  if (backup.prompts) await tx.prompt.createMany({ data: backup.prompts });
  if (backup.chatAssistants) await tx.chatAssistant.createMany({ data: backup.chatAssistants });
  if (backup.chatThreads) await tx.chatThread.createMany({ data: backup.chatThreads });
  if (backup.chatMessages) await tx.chatMessage.createMany({ data: backup.chatMessages });
  if (backup.generatedQuizzes) await tx.generatedQuiz.createMany({ data: backup.generatedQuizzes.map(toGeneratedQuizRow) });
  if (backup.quizQuestionResults) await tx.quizQuestionResult.createMany({ data: backup.quizQuestionResults });
  if (backup.quizErrorLinks) await tx.quizErrorLink.createMany({ data: backup.quizErrorLinks });
}

export class PrismaBackupRestorer implements BackupRestorer {
  constructor(private readonly client: PrismaClient) {}

  async restore(backup: RestorableBackup): Promise<void> {
    await this.client.$transaction(async (tx) => {
      await clearTables(tx, backup);
      await insertRows(tx, backup);
    }, TRANSACTION_OPTIONS);
  }
}
