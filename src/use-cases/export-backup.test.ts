import { InMemoryKanbanColumnRepository } from "@/repositories/in-memory-kanban-column-repository";
import { describe, expect, it } from "vitest";
import {
  InMemoryDailyChallengeRepository,
  buildChallenge,
} from "@/repositories/in-memory-daily-challenge-repository";
import { InMemoryKanbanCardRepository, buildKanbanCard } from "@/repositories/in-memory-kanban-card-repository";
import { InMemorySectionWorkRepository, buildSectionWork } from "@/repositories/in-memory-section-work-repository";
import { InMemoryErrorNoteRepository, buildErrorNote } from "@/repositories/in-memory-error-note-repository";
import { InMemoryIdeaCardRepository, buildIdeaCard } from "@/repositories/in-memory-idea-card-repository";
import { InMemoryPromptRepository, buildPrompt } from "@/repositories/in-memory-prompt-repository";
import {
  InMemoryStudyActivityRepository,
  buildStudyActivity,
} from "@/repositories/in-memory-study-activity-repository";
import {
  InMemoryFlashcardRepository,
  buildFlashcard,
} from "@/repositories/in-memory-flashcard-repository";
import {
  InMemoryStudyDayRepository,
  buildStudyDay,
} from "@/repositories/in-memory-study-day-repository";
import { backupFileName, exportBackup } from "@/use-cases/export-backup";

import { InMemoryGeneratedQuizRepository, InMemoryQuizErrorLinkRepository } from "@/repositories/in-memory-generated-quiz-repositories";
import { InMemoryChatAssistantRepository, InMemoryChatThreadRepository, buildChatAssistant } from "@/repositories/in-memory-chat-repositories";

function chatThreads(): InMemoryChatThreadRepository {
  const repository = new InMemoryChatThreadRepository();
  void repository.create({ title: "Dúvida", assistantId: "assistente-1", assistantName: "Tira-dúvidas" }).then(async (thread) => {
    await repository.addMessage(thread.id, "USER", "Oi");
    await repository.addMessage(thread.id, "ASSISTANT", "Olá");
  });
  return repository;
}

const NOW = new Date("2026-11-25T14:30:00.000Z");

describe("exportBackup", () => {
  it("reúne dias, flashcards e desafios com a data da exportação", async () => {
    const backup = await exportBackup(
      {
        studyDays: new InMemoryStudyDayRepository([buildStudyDay({ dayNumber: 1 })]),
        flashcards: new InMemoryFlashcardRepository([buildFlashcard()]),
        challenges: new InMemoryDailyChallengeRepository([buildChallenge()]),
        kanbanCards: new InMemoryKanbanCardRepository([buildKanbanCard()]),
        kanbanColumns: new InMemoryKanbanColumnRepository(),
        sectionWorks: new InMemorySectionWorkRepository([buildSectionWork()]),
        studyActivities: new InMemoryStudyActivityRepository([buildStudyActivity()]),
        errorNotes: new InMemoryErrorNoteRepository([buildErrorNote()]),
        ideaCards: new InMemoryIdeaCardRepository([buildIdeaCard()]),
        prompts: new InMemoryPromptRepository([buildPrompt()]),
        chatAssistants: new InMemoryChatAssistantRepository([buildChatAssistant()]),
        chatThreads: chatThreads(),
        generatedQuizzes: new InMemoryGeneratedQuizRepository(),
        quizErrorLinks: new InMemoryQuizErrorLinkRepository(new InMemoryKanbanCardRepository()),
      },
      NOW,
    );

    expect(backup.version).toBe(7);
    expect(backup.exportedAt).toBe("2026-11-25T14:30:00.000Z");
    expect(backup.studyDays).toHaveLength(1);
    expect(backup.flashcards).toHaveLength(1);
    expect(backup.challenges).toHaveLength(1);
    expect(backup.kanbanCards).toHaveLength(1);
    expect(backup.sectionWorks).toHaveLength(1);
    expect(backup.studyActivities).toHaveLength(1);
    expect(backup.errorNotes).toHaveLength(1);
    expect(backup.ideaCards).toHaveLength(1);
    expect(backup.prompts).toHaveLength(1);
    expect(backup.chatAssistants).toHaveLength(1);
    expect(backup.chatThreads).toHaveLength(1);
    expect(backup.chatMessages).toHaveLength(2);
    expect(backup.generatedQuizzes).toEqual([]);
    expect(backup.quizErrorLinks).toEqual([]);
  });
});

describe("backupFileName", () => {
  it("gera um nome de arquivo com data e hora, sem dois-pontos", () => {
    expect(backupFileName(NOW)).toBe("devjr120-backup-2026-11-25T14-30-00.json");
  });
});
