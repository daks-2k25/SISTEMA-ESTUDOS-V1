import { describe, expect, it } from "vitest";
import { asFile, buildBackup, withoutKeys } from "@/services/backup-fixtures";
import { parseBackup, previewBackup } from "@/services/backup-format";

function errorOf(content: string): string {
  const result = parseBackup(content);
  if (result.ok) throw new Error("Era esperado um erro");
  return result.error;
}

function versionOne() {
  return { ...withoutKeys(buildBackup(), "kanbanCards", "sectionWorks", "studyActivities"), version: 1 };
}

describe("parseBackup", () => {
  it("aceita um backup válido e devolve as datas como Date", () => {
    const result = parseBackup(asFile(buildBackup()));

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.backup.studyDays[0].completedAt).toEqual(new Date("2026-11-24T22:00:00.000Z"));
    expect(result.backup.kanbanCards?.[0].origin?.studyDayId).toBe("dia-1");
    expect(result.backup.studyActivities).toHaveLength(1);
  });

  it("recusa um arquivo corrompido", () => {
    expect(errorOf('{"version": 3, "studyDays": [')).toBe("O arquivo não é um JSON válido.");
  });

  it("recusa uma versão desconhecida ou ausente", () => {
    expect(errorOf(asFile({ ...buildBackup(), version: 99 }))).toContain("Versão de backup desconhecida (99)");
    expect(errorOf(asFile(withoutKeys(buildBackup(), "version")))).toContain("Versão de backup desconhecida");
  });

  it("aponta o campo com tipo errado, em português", () => {
    const backup = buildBackup();
    const broken = { ...backup, flashcards: [{ ...backup.flashcards[0], easeFactor: "alto" }] };

    expect(errorOf(asFile(broken))).toBe("Formato inválido. O campo 'easeFactor' (flashcard 1) deveria ser um número.");
  });

  it("explica em português uma data inválida, sem nenhum texto em inglês", () => {
    const message = errorOf(asFile({ ...buildBackup(), exportedAt: "ontem" }));

    expect(message).toBe(
      "Formato inválido. O campo 'data do backup' tem um formato inválido. Use data e hora no padrão ISO.",
    );
    expect(message).not.toMatch(/invalid|expected|received|string|datetime|required/i);
  });

  it("mostra no máximo 3 erros e conta o restante", () => {
    const backup = buildBackup();
    const broken = {
      ...backup,
      studyDays: backup.studyDays.map((day) => ({ ...day, scheduledDate: "x", completedAt: "y" })),
    };

    const message = errorOf(asFile(broken));

    expect(message.match(/O campo/g)).toHaveLength(3);
    expect(message).toContain("(dia 1)");
    expect(message).toMatch(/E mais 1 erro\.$/);
  });

  it("recusa a versão 3 sem as atividades", () => {
    expect(errorOf(asFile(withoutKeys(buildBackup(), "studyActivities")))).toBe(
      "Formato inválido. O campo 'atividades' está faltando.",
    );
  });

  it("aceita a versão 1, sem Kanban, trabalhos e atividades, mantendo essas tabelas como estão", () => {
    const result = parseBackup(asFile(versionOne()));

    expect(result.ok && result.backup).toMatchObject({ version: 1, kanbanCards: null, sectionWorks: null, studyActivities: null });
  });

  it("aceita a versão 2 com cards sem o vínculo de dia", () => {
    const backup = buildBackup();
    const versionTwo = {
      ...withoutKeys(backup, "studyActivities"),
      version: 2,
      kanbanCards: backup.kanbanCards.map((card) => withoutKeys(card, "origin")),
    };
    const result = parseBackup(asFile(versionTwo));

    expect(result.ok && result.backup.kanbanCards?.[0].origin).toBeNull();
    expect(result.ok && result.backup.studyActivities).toBeNull();
  });

  it("aceita a versão 4, sem ideias e sem prompts, mantendo essas tabelas como estão", () => {
    const result = parseBackup(asFile({ ...withoutKeys(buildBackup(), "ideaCards", "prompts"), version: 4 }));

    expect(result.ok && result.backup).toMatchObject({ version: 4, ideaCards: null, prompts: null });
  });

  it("aceita a versão 5, sem dados do chat, mantendo-os como estão", () => {
    const result = parseBackup(asFile({ ...withoutKeys(buildBackup(), "chatAssistants", "chatThreads", "chatMessages"), version: 5 }));

    expect(result.ok && result.backup).toMatchObject({ version: 5, chatAssistants: null, chatThreads: null, chatMessages: null });
  });

  it("aceita a versão 6, sem quizzes gerados, mantendo-os como estão", () => {
    const keys = ["generatedQuizzes", "quizQuestionResults", "quizErrorLinks"];
    const result = parseBackup(asFile({ ...withoutKeys(buildBackup(), ...keys), version: 6 }));

    expect(result.ok && result.backup).toMatchObject({ version: 6, generatedQuizzes: null, quizErrorLinks: null });
  });

  it("recusa vínculo de erro que aponta para um card fora do arquivo", () => {
    const backup = buildBackup();
    const broken = { ...backup, quizErrorLinks: [{ ...backup.quizErrorLinks[0], cardId: "card-sumido" }] };

    expect(errorOf(asFile(broken))).toContain("vinculo-1");
  });

  it("recusa mensagem de conversa que não está no arquivo", () => {
    const backup = buildBackup();
    const broken = { ...backup, chatMessages: [{ ...backup.chatMessages[0], threadId: "conversa-sumida" }] };

    expect(errorOf(asFile(broken))).toContain("conversa-sumida");
  });

  it("aceita a versão 3, sem caderno de erros e sem quiz nos dias", () => {
    const result = parseBackup(asFile({ ...withoutKeys(buildBackup(), "errorNotes"), version: 3 }));

    expect(result.ok && result.backup.errorNotes).toBeNull();
    expect(result.ok && result.backup.studyDays[0].quizContent).toBeNull();
  });

  it("recusa um erro ligado a um flashcard que não está no arquivo", () => {
    const backup = buildBackup();
    const broken = { ...backup, errorNotes: [{ ...backup.errorNotes[0], flashcardId: "card-sumido" }] };

    expect(errorOf(asFile(broken))).toBe("Um erro aponta para um flashcard que não está no arquivo (card-sumido).");
  });

  it("recusa referências a dias que não estão no arquivo e números de dia repetidos", () => {
    const backup = buildBackup();
    const orphan = { ...backup, flashcards: [{ ...backup.flashcards[0], studyDayId: "dia-77" }] };
    const repeated = { ...backup, studyDays: [backup.studyDays[0], { ...backup.studyDays[1], dayNumber: 1 }] };

    expect(errorOf(asFile(orphan))).toContain("dia-77");
    expect(errorOf(asFile(repeated))).toBe("O arquivo repete número de dia: 1.");
  });
});

describe("previewBackup", () => {
  it("conta dias, notas, flashcards, cards e atividades", () => {
    const result = parseBackup(asFile(buildBackup()));
    if (!result.ok) throw new Error(result.error);

    expect(previewBackup(result.backup)).toEqual({
      version: 7,
      exportedAt: "2026-11-28T18:20:26.000Z",
      studyDays: 2,
      notes: 1,
      flashcards: 1,
      challenges: 1,
      kanbanCards: 1,
      sectionWorks: 1,
      studyActivities: 1,
      errorNotes: 1,
      ideaCards: 1,
      prompts: 1,
      chatAssistants: 1,
      chatThreads: 1,
      chatMessages: 1,
      generatedQuizzes: 1,
      quizQuestionResults: 1,
    });
  });
});
