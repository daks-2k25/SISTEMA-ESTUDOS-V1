import { downloadResponse, rejectUnlessLoggedIn } from "@/lib/http";
import {
  chatAssistantRepository,
  chatThreadRepository,
  dailyChallengeRepository,
  errorNoteRepository,
  flashcardRepository,
  generatedQuizRepository,
  ideaCardRepository,
  kanbanCardRepository,
  kanbanColumnRepository,
  promptRepository,
  quizErrorLinkRepository,
  sectionWorkRepository,
  studyActivityRepository,
  studyDayRepository,
} from "@/lib/repositories";
import { backupFileName, exportBackup } from "@/use-cases/export-backup";

export async function GET(): Promise<Response> {
  const rejection = await rejectUnlessLoggedIn();
  if (rejection) return rejection;

  const now = new Date();
  const backup = await exportBackup(
    {
      studyDays: studyDayRepository,
      flashcards: flashcardRepository,
      challenges: dailyChallengeRepository,
      kanbanCards: kanbanCardRepository,
      kanbanColumns: kanbanColumnRepository,
      sectionWorks: sectionWorkRepository,
      studyActivities: studyActivityRepository,
      errorNotes: errorNoteRepository,
      ideaCards: ideaCardRepository,
      prompts: promptRepository,
      chatAssistants: chatAssistantRepository,
      chatThreads: chatThreadRepository,
      generatedQuizzes: generatedQuizRepository,
      quizErrorLinks: quizErrorLinkRepository,
    },
    now,
  );

  return downloadResponse(JSON.stringify(backup, null, 2), backupFileName(now), "application/json");
}
