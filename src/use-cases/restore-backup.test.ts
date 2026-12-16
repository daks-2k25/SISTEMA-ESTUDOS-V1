import { describe, expect, it } from "vitest";
import { InvalidInputError } from "@/domain/errors";
import { InMemoryBackupRestorer, type DatabaseSnapshot } from "@/repositories/in-memory-backup-restorer";
import { buildKanbanCard } from "@/repositories/in-memory-kanban-card-repository";
import { buildStudyActivity } from "@/repositories/in-memory-study-activity-repository";
import { buildStudyDay } from "@/repositories/in-memory-study-day-repository";
import { asFile, buildBackup, withoutKeys } from "@/services/backup-fixtures";
import { restoreBackup } from "@/use-cases/restore-backup";

function currentDatabase(): DatabaseSnapshot {
  return {
    studyDays: [buildStudyDay({ dayNumber: 9, notes: "estado atual" })],
    flashcards: [],
    challenges: [],
    kanbanColumns: [],

    kanbanCards: [buildKanbanCard({ id: "kanban-atual" })],
    sectionWorks: [],
    studyActivities: [buildStudyActivity({ date: "2026-11-27", flashcardsReviewed: 5 })],
    errorNotes: [],
    ideaCards: [],
    prompts: [],
    chatAssistants: [],
    chatThreads: [],
    chatMessages: [],
    generatedQuizzes: [],
    quizQuestionResults: [],
    quizErrorLinks: [],
  };
}

describe("restoreBackup", () => {
  it("substitui todas as tabelas pelos dados do backup", async () => {
    const restorer = new InMemoryBackupRestorer(currentDatabase());

    const preview = await restoreBackup(restorer, asFile(buildBackup()));
    const database = restorer.current();

    expect(preview.studyDays).toBe(2);
    expect(database.studyDays.map((day) => day.dayNumber)).toEqual([1, 2]);
    expect(database.kanbanCards.map((card) => card.id)).toEqual(["kanban-1"]);
    expect(database.studyActivities.map((activity) => activity.date)).toEqual(["2026-11-24"]);
  });

  it("recusa um arquivo inválido sem alterar nada", async () => {
    const restorer = new InMemoryBackupRestorer(currentDatabase());

    await expect(restoreBackup(restorer, "não é json")).rejects.toBeInstanceOf(InvalidInputError);
    await expect(restoreBackup(restorer, asFile({ ...buildBackup(), version: 99 }))).rejects.toThrow("Versão de backup desconhecida");
    expect(restorer.current()).toEqual(currentDatabase());
  });

  it("não altera nada quando a gravação falha no meio", async () => {
    const restorer = new InMemoryBackupRestorer(currentDatabase(), "kanbanCards");

    await expect(restoreBackup(restorer, asFile(buildBackup()))).rejects.toThrow("Falha simulada");
    expect(restorer.current()).toEqual(currentDatabase());
  });

  it("restaura um backup antigo e mantém as tabelas que ele não tem", async () => {
    const restorer = new InMemoryBackupRestorer(currentDatabase());
    const versionOne = { ...withoutKeys(buildBackup(), "kanbanCards", "sectionWorks", "studyActivities"), version: 1 };

    await restoreBackup(restorer, asFile(versionOne));
    const database = restorer.current();

    expect(database.studyDays.map((day) => day.dayNumber)).toEqual([1, 2]);
    expect(database.kanbanCards.map((card) => card.id)).toEqual(["kanban-atual"]);
    expect(database.studyActivities).toEqual(currentDatabase().studyActivities);
  });
});
