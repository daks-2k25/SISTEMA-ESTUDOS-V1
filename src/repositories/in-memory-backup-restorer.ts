import type { RestorableBackup } from "@/domain/backup";
import type { ChatAssistant, ChatMessage, ChatThread } from "@/domain/chat";
import type { DailyChallenge } from "@/domain/daily-challenge";
import type { ErrorNote } from "@/domain/error-note";
import type { Flashcard } from "@/domain/flashcard";
import type { IdeaCard } from "@/domain/idea";
import type { KanbanCard, KanbanColumn } from "@/domain/kanban";
import type { GeneratedQuiz, QuizErrorLink, QuizQuestionResult } from "@/domain/generated-quiz";
import type { Prompt } from "@/domain/prompt";
import type { SectionWork } from "@/domain/section-work";
import type { StudyActivity } from "@/domain/study-activity";
import type { StudyDay } from "@/domain/study-day";
import type { BackupRestorer } from "@/repositories/backup-restorer";

export interface DatabaseSnapshot {
  studyDays: StudyDay[];
  flashcards: Flashcard[];
  challenges: DailyChallenge[];
  kanbanColumns: KanbanColumn[];
  kanbanCards: KanbanCard[];
  sectionWorks: SectionWork[];
  studyActivities: StudyActivity[];
  errorNotes: ErrorNote[];
  ideaCards: IdeaCard[];
  prompts: Prompt[];
  chatAssistants: ChatAssistant[];
  chatThreads: ChatThread[];
  chatMessages: ChatMessage[];
  generatedQuizzes: GeneratedQuiz[];
  quizQuestionResults: QuizQuestionResult[];
  quizErrorLinks: QuizErrorLink[];
}

export type RestoreStep = keyof DatabaseSnapshot;

const RESTORE_ORDER: RestoreStep[] = [
  "studyDays",
  "flashcards",
  "challenges",
  "kanbanColumns",
  "kanbanCards",
  "sectionWorks",
  "studyActivities",
  "errorNotes",
  "ideaCards",
  "prompts",
  "chatAssistants",
  "chatThreads",
  "chatMessages",
  "generatedQuizzes",
  "quizQuestionResults",
  "quizErrorLinks",
];

export function emptySnapshot(): DatabaseSnapshot {
  return { studyDays: [], flashcards: [], challenges: [], kanbanColumns: [], kanbanCards: [], sectionWorks: [], studyActivities: [], errorNotes: [], ideaCards: [], prompts: [], chatAssistants: [], chatThreads: [], chatMessages: [], generatedQuizzes: [], quizQuestionResults: [], quizErrorLinks: [] };
}

export class InMemoryBackupRestorer implements BackupRestorer {
  private snapshot: DatabaseSnapshot;

  constructor(
    initial: DatabaseSnapshot = emptySnapshot(),
    private readonly failingStep: RestoreStep | null = null,
  ) {
    this.snapshot = structuredClone(initial);
  }

  current(): DatabaseSnapshot {
    return structuredClone(this.snapshot);
  }

  async restore(backup: RestorableBackup): Promise<void> {
    const draft: DatabaseSnapshot = structuredClone(this.snapshot);
    const draftTables: Record<RestoreStep, unknown[]> = draft;
    for (const step of RESTORE_ORDER) {
      const rows = backup[step];
      if (rows === null) continue;
      if (step === this.failingStep) throw new Error("Falha simulada ao gravar " + step);
      draftTables[step] = structuredClone(rows);
    }
    this.snapshot = draft;
  }
}
