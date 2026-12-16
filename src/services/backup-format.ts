import {
  SUPPORTED_BACKUP_VERSIONS,
  type BackupPreview,
  type RestorableBackup,
} from "@/domain/backup";
import { isFixedColumnId } from "@/domain/kanban";
import { describeBackupProblem, summarizeBackupIssues } from "@/services/backup-issues";
import { backupFileSchema, type BackupFile } from "@/services/backup-schema";

export type BackupParseResult = { ok: true; backup: RestorableBackup } | { ok: false; error: string };

type UniqueCheck = [label: string, values: Array<string | number>];
type DayReferenceCheck = [label: string, studyDayIds: string[]];

const SUPPORTED_LABEL = SUPPORTED_BACKUP_VERSIONS.join(", ");

function readJson(content: string): unknown {
  try {
    return JSON.parse(content);
  } catch {
    return undefined;
  }
}

function versionOf(data: unknown): unknown {
  return typeof data === "object" && data !== null && "version" in data ? data.version : undefined;
}

function isSupportedVersion(version: unknown): boolean {
  return (SUPPORTED_BACKUP_VERSIONS as readonly unknown[]).includes(version);
}

function toRestorable(file: BackupFile): RestorableBackup {
  return {
    version: file.version,
    exportedAt: file.exportedAt,
    studyDays: file.studyDays,
    flashcards: file.flashcards,
    challenges: file.challenges,
    kanbanColumns: "kanbanColumns" in file ? file.kanbanColumns : null,
    kanbanCards: "kanbanCards" in file ? file.kanbanCards : null,
    sectionWorks: "sectionWorks" in file ? file.sectionWorks : null,
    studyActivities: "studyActivities" in file ? file.studyActivities : null,
    errorNotes: "errorNotes" in file ? file.errorNotes : null,
    ideaCards: "ideaCards" in file ? file.ideaCards : null,
    prompts: "prompts" in file ? file.prompts : null,
    chatAssistants: "chatAssistants" in file ? file.chatAssistants : null,
    chatThreads: "chatThreads" in file ? file.chatThreads : null,
    chatMessages: "chatMessages" in file ? file.chatMessages : null,
    generatedQuizzes: "generatedQuizzes" in file ? file.generatedQuizzes : null,
    quizQuestionResults: "quizQuestionResults" in file ? file.quizQuestionResults : null,
    quizErrorLinks: "quizErrorLinks" in file ? file.quizErrorLinks : null,
  };
}

function firstDuplicate(values: Array<string | number>): string | number | null {
  const seen = new Set<string | number>();
  for (const value of values) {
    if (seen.has(value)) return value;
    seen.add(value);
  }
  return null;
}

function uniqueChecks(backup: RestorableBackup): UniqueCheck[] {
  return [
    ["id de dia", backup.studyDays.map((day) => day.id)],
    ["número de dia", backup.studyDays.map((day) => day.dayNumber)],
    ["id de flashcard", backup.flashcards.map((card) => card.id)],
    ["id de desafio", backup.challenges.map((challenge) => challenge.id)],
    ["desafio no mesmo dia", backup.challenges.map((challenge) => challenge.studyDayId + " / " + challenge.title)],
    ["id de card do Kanban", (backup.kanbanCards ?? []).map((card) => card.id)],
    ["id de coluna do Kanban", (backup.kanbanColumns ?? []).map((column) => column.id)],
    ["trabalho de seção", (backup.sectionWorks ?? []).map((work) => work.sectionNumber)],
    ["data de atividade", (backup.studyActivities ?? []).map((activity) => activity.date)],
    ["id de erro", (backup.errorNotes ?? []).map((note) => note.id)],
    ["id de ideia", (backup.ideaCards ?? []).map((card) => card.id)],
    ["id de prompt", (backup.prompts ?? []).map((prompt) => prompt.id)],
    ["id de assistente", (backup.chatAssistants ?? []).map((assistant) => assistant.id)],
    ["id de conversa", (backup.chatThreads ?? []).map((thread) => thread.id)],
    ["id de mensagem", (backup.chatMessages ?? []).map((message) => message.id)],
    ["id de quiz gerado", (backup.generatedQuizzes ?? []).map((quiz) => quiz.id)],
    ["id de resultado de quiz", (backup.quizQuestionResults ?? []).map((result) => result.id)],
    ["id de vínculo de erro", (backup.quizErrorLinks ?? []).map((link) => link.id)],
    ["flashcard de erro", (backup.errorNotes ?? []).flatMap((note) => (note.flashcardId ? [note.flashcardId] : []))],
  ];
}

function findDuplicateProblem(backup: RestorableBackup): string | null {
  for (const [label, values] of uniqueChecks(backup)) {
    const duplicate = firstDuplicate(values);
    if (duplicate !== null) return "O arquivo repete " + label + ": " + duplicate + ".";
  }
  return null;
}

function dayReferenceChecks(backup: RestorableBackup): DayReferenceCheck[] {
  return [
    ["flashcard", backup.flashcards.map((card) => card.studyDayId)],
    ["desafio", backup.challenges.map((challenge) => challenge.studyDayId)],
    ["card do Kanban", (backup.kanbanCards ?? []).flatMap((card) => (card.origin ? [card.origin.studyDayId] : []))],
    ["erro", (backup.errorNotes ?? []).flatMap((note) => (note.studyDayId ? [note.studyDayId] : []))],
    ["quiz gerado", (backup.generatedQuizzes ?? []).map((quiz) => quiz.studyDayId)],
  ];
}

function findMissingFlashcardProblem(backup: RestorableBackup): string | null {
  const flashcardIds = new Set(backup.flashcards.map((card) => card.id));
  const missing = (backup.errorNotes ?? []).find((note) => note.flashcardId && !flashcardIds.has(note.flashcardId));
  return missing ? "Um erro aponta para um flashcard que não está no arquivo (" + missing.flashcardId + ")." : null;
}

function findMissingChatLinkProblem(backup: RestorableBackup): string | null {
  const assistantIds = new Set((backup.chatAssistants ?? []).map((assistant) => assistant.id));
  const threadIds = new Set((backup.chatThreads ?? []).map((thread) => thread.id));
  const orphanThread = (backup.chatThreads ?? []).find((thread) => thread.assistantId && !assistantIds.has(thread.assistantId));
  if (orphanThread) return "Uma conversa aponta para um assistente que não está no arquivo (" + orphanThread.assistantId + ").";
  const orphanMessage = (backup.chatMessages ?? []).find((message) => !threadIds.has(message.threadId));
  return orphanMessage ? "Uma mensagem aponta para uma conversa que não está no arquivo (" + orphanMessage.threadId + ")." : null;
}

function findMissingGeneratedQuizProblem(backup: RestorableBackup): string | null {
  const quizIds = new Set((backup.generatedQuizzes ?? []).map((quiz) => quiz.id));
  const cardIds = new Set((backup.kanbanCards ?? []).map((card) => card.id));
  const orphanResult = (backup.quizQuestionResults ?? []).find((result) => !quizIds.has(result.quizId));
  if (orphanResult) return "Um resultado de quiz aponta para um quiz que não está no arquivo (" + orphanResult.quizId + ").";
  const orphanLink = (backup.quizErrorLinks ?? []).find((link) => !quizIds.has(link.quizId) || !cardIds.has(link.cardId));
  return orphanLink ? "Um vínculo de erro aponta para um quiz ou card que não está no arquivo (" + orphanLink.id + ")." : null;
}

function findMissingColumnProblem(backup: RestorableBackup): string | null {
  const columnIds = new Set((backup.kanbanColumns ?? []).map((column) => column.id));
  const orphan = (backup.kanbanCards ?? []).find((card) => !isFixedColumnId(card.column) && !columnIds.has(card.column));
  return orphan ? "Um card do Kanban está numa coluna que não está no arquivo (" + orphan.column + ")." : null;
}

function findMissingDayProblem(backup: RestorableBackup): string | null {
  const dayIds = new Set(backup.studyDays.map((day) => day.id));
  for (const [label, studyDayIds] of dayReferenceChecks(backup)) {
    const missing = studyDayIds.find((id) => !dayIds.has(id));
    if (missing) return "Um " + label + " aponta para um dia que não está no arquivo (" + missing + ").";
  }
  return null;
}

export function parseBackup(content: string): BackupParseResult {
  const data = readJson(content);
  if (data === undefined) return { ok: false, error: "O arquivo não é um JSON válido." };

  const version = versionOf(data);
  if (!isSupportedVersion(version)) {
    return {
      ok: false,
      error: "Versão de backup desconhecida (" + String(version) + "). Versões aceitas: " + SUPPORTED_LABEL + ".",
    };
  }

  const parsed = backupFileSchema.safeParse(data, { error: describeBackupProblem });
  if (!parsed.success) return { ok: false, error: summarizeBackupIssues(parsed.error.issues) };

  const backup = toRestorable(parsed.data);
  const problem = findDuplicateProblem(backup) ?? findMissingColumnProblem(backup) ?? findMissingDayProblem(backup) ?? findMissingFlashcardProblem(backup) ?? findMissingChatLinkProblem(backup) ?? findMissingGeneratedQuizProblem(backup);
  return problem ? { ok: false, error: problem } : { ok: true, backup };
}

export function previewBackup(backup: RestorableBackup): BackupPreview {
  return {
    version: backup.version,
    exportedAt: backup.exportedAt,
    studyDays: backup.studyDays.length,
    notes: backup.studyDays.filter((day) => (day.notes ?? "").trim() !== "").length,
    flashcards: backup.flashcards.length,
    challenges: backup.challenges.length,
    kanbanCards: backup.kanbanCards?.length ?? null,
    sectionWorks: backup.sectionWorks?.length ?? null,
    studyActivities: backup.studyActivities?.length ?? null,
    errorNotes: backup.errorNotes?.length ?? null,
    ideaCards: backup.ideaCards?.length ?? null,
    prompts: backup.prompts?.length ?? null,
    chatAssistants: backup.chatAssistants?.length ?? null,
    chatThreads: backup.chatThreads?.length ?? null,
    chatMessages: backup.chatMessages?.length ?? null,
    generatedQuizzes: backup.generatedQuizzes?.length ?? null,
    quizQuestionResults: backup.quizQuestionResults?.length ?? null,
  };
}
