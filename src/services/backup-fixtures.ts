import { BACKUP_VERSION, type Backup } from "@/domain/backup";
import { buildGeneratedQuiz, buildQuizResult } from "@/repositories/in-memory-generated-quiz-repositories";
import { buildChatAssistant, buildChatMessage, buildChatThread } from "@/repositories/in-memory-chat-repositories";
import { buildChallenge } from "@/repositories/in-memory-daily-challenge-repository";
import { buildErrorNote } from "@/repositories/in-memory-error-note-repository";
import { buildFlashcard } from "@/repositories/in-memory-flashcard-repository";
import { buildIdeaCard } from "@/repositories/in-memory-idea-card-repository";
import { buildKanbanCard } from "@/repositories/in-memory-kanban-card-repository";
import { buildPrompt } from "@/repositories/in-memory-prompt-repository";
import { buildSectionWork } from "@/repositories/in-memory-section-work-repository";
import { buildStudyActivity } from "@/repositories/in-memory-study-activity-repository";
import { buildStudyDay } from "@/repositories/in-memory-study-day-repository";

export function buildBackup(): Backup {
  return {
    version: BACKUP_VERSION,
    exportedAt: "2026-11-28T18:20:26.000Z",
    studyDays: [
      buildStudyDay({ dayNumber: 1, notes: "Closures", completedAt: new Date("2026-11-24T22:00:00.000Z"), isCompleted: true }),
      buildStudyDay({ dayNumber: 2 }),
    ],
    flashcards: [buildFlashcard({ id: "card-1", studyDayId: "dia-1" })],
    challenges: [buildChallenge({ id: "desafio-1", studyDayId: "dia-2" })],
    kanbanColumns: [],
    kanbanCards: [
      buildKanbanCard({ id: "kanban-1", origin: { studyDayId: "dia-1", dayNumber: 1, sourceLesson: 1 } }),
    ],
    sectionWorks: [buildSectionWork()],
    studyActivities: [buildStudyActivity({ date: "2026-11-24", flashcardsReviewed: 6 })],
    errorNotes: [buildErrorNote({ id: "erro-1", studyDayId: "dia-1", dayNumber: 1, flashcardId: "card-1" })],
    ideaCards: [buildIdeaCard()],
    prompts: [buildPrompt()],
    chatAssistants: [buildChatAssistant()],
    chatThreads: [buildChatThread()],
    chatMessages: [buildChatMessage()],
    generatedQuizzes: [buildGeneratedQuiz({ studyDayId: "dia-1" })],
    quizQuestionResults: [buildQuizResult()],
    quizErrorLinks: [{ id: "vinculo-1", cardId: "kanban-1", quizId: "quiz-gerado-1", questionId: "q1", flashcardId: null, flashcardPassedAt: null, flashcardDismissed: false }],
  };
}

export function asFile(data: unknown): string {
  return JSON.stringify(data);
}

export function withoutKeys<Source extends object>(source: Source, ...keys: string[]): Record<string, unknown> {
  return Object.fromEntries(Object.entries(source).filter(([key]) => !keys.includes(key)));
}
