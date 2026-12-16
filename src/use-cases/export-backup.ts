import { BACKUP_VERSION, type Backup } from "@/domain/backup";
import type { ChatAssistantRepository, ChatThreadRepository } from "@/repositories/chat-repositories";
import type { DailyChallengeRepository } from "@/repositories/daily-challenge-repository";
import type { ErrorNoteRepository } from "@/repositories/error-note-repository";
import type { FlashcardRepository } from "@/repositories/flashcard-repository";
import type { GeneratedQuizRepository, QuizErrorLinkRepository } from "@/repositories/generated-quiz-repositories";
import type { IdeaCardRepository } from "@/repositories/idea-card-repository";
import type { KanbanCardRepository } from "@/repositories/kanban-card-repository";
import type { KanbanColumnRepository } from "@/repositories/kanban-column-repository";
import type { PromptRepository } from "@/repositories/prompt-repository";
import type { SectionWorkRepository } from "@/repositories/section-work-repository";
import type { StudyActivityRepository } from "@/repositories/study-activity-repository";
import type { StudyDayRepository } from "@/repositories/study-day-repository";

export interface BackupRepositories {
  studyDays: StudyDayRepository;
  flashcards: FlashcardRepository;
  challenges: DailyChallengeRepository;
  kanbanCards: KanbanCardRepository;
  kanbanColumns: KanbanColumnRepository;
  sectionWorks: SectionWorkRepository;
  studyActivities: StudyActivityRepository;
  errorNotes: ErrorNoteRepository;
  ideaCards: IdeaCardRepository;
  prompts: PromptRepository;
  chatAssistants: ChatAssistantRepository;
  chatThreads: ChatThreadRepository;
  generatedQuizzes: GeneratedQuizRepository;
  quizErrorLinks: QuizErrorLinkRepository;
}

export async function exportBackup(
  repositories: BackupRepositories,
  now: Date,
): Promise<Backup> {
  const [studyDays, flashcards, challenges, kanbanCards, sectionWorks, studyActivities, errorNotes, ideaCards, prompts, chatAssistants, chatThreads, generatedQuizzes, quizQuestionResults, quizErrorLinks] = await Promise.all([
    repositories.studyDays.findAll(),
    repositories.flashcards.findAll(),
    repositories.challenges.findAll(),
    repositories.kanbanCards.findAll(),
    repositories.sectionWorks.findAll(),
    repositories.studyActivities.findAll(),
    repositories.errorNotes.findAll(),
    repositories.ideaCards.findAll(),
    repositories.prompts.findAll(),
    repositories.chatAssistants.findAll(),
    repositories.chatThreads.findAll(),
    repositories.generatedQuizzes.findAll(),
    repositories.generatedQuizzes.findAllResults(),
    repositories.quizErrorLinks.findAll(),
  ]);
  const kanbanColumns = await repositories.kanbanColumns.findAll();
  const chatMessages = (await Promise.all(chatThreads.map((thread) => repositories.chatThreads.findMessages(thread.id)))).flat();

  return {
    version: BACKUP_VERSION,
    exportedAt: now.toISOString(),
    studyDays,
    flashcards,
    challenges,
    kanbanColumns,
    kanbanCards,
    sectionWorks,
    studyActivities,
    errorNotes,
    ideaCards,
    prompts,
    chatAssistants,
    chatThreads,
    chatMessages,
    generatedQuizzes,
    quizQuestionResults,
    quizErrorLinks,
  };
}
export function backupFileName(now: Date): string {
  return "devjr120-backup-" + now.toISOString().slice(0, 19).replaceAll(":", "-") + ".json";
}
