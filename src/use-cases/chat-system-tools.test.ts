import { describe, expect, it } from "vitest";
import type { ChatProposal } from "@/domain/chat-proposal";
import { InMemoryChatThreadRepository } from "@/repositories/in-memory-chat-repositories";
import { InMemoryDailyChallengeRepository } from "@/repositories/in-memory-daily-challenge-repository";
import { InMemoryErrorNoteRepository } from "@/repositories/in-memory-error-note-repository";
import { buildFlashcard, InMemoryFlashcardRepository } from "@/repositories/in-memory-flashcard-repository";
import { InMemoryGeneratedQuizRepository } from "@/repositories/in-memory-generated-quiz-repositories";
import { InMemoryIdeaCardRepository } from "@/repositories/in-memory-idea-card-repository";
import { InMemoryKanbanCardRepository } from "@/repositories/in-memory-kanban-card-repository";
import { InMemoryPromptRepository } from "@/repositories/in-memory-prompt-repository";
import { InMemorySectionWorkRepository } from "@/repositories/in-memory-section-work-repository";
import { InMemoryStudyActivityRepository } from "@/repositories/in-memory-study-activity-repository";
import { buildStudyDay, InMemoryStudyDayRepository } from "@/repositories/in-memory-study-day-repository";
import { describeProposalsForModel, encodeProposal, splitReply } from "@/services/chat-proposals";
import { InMemoryKanbanColumnRepository } from "@/repositories/in-memory-kanban-column-repository";
import { createSystemToolbox, type SystemToolRepositories } from "@/use-cases/chat-system-tools";
import { resolveChatProposal } from "@/use-cases/resolve-chat-proposal";

const NOW = new Date("2026-12-10T15:00:00.000Z");
const ZONE = "America/Sao_Paulo";

function repositories(): SystemToolRepositories {
  return {
    studyDays: new InMemoryStudyDayRepository([buildStudyDay({ dayNumber: 3, topicTitle: "Funções", notes: "travei em recursão" })]),
    flashcards: new InMemoryFlashcardRepository([buildFlashcard()]),
    studyActivities: new InMemoryStudyActivityRepository(),
    errorNotes: new InMemoryErrorNoteRepository(),
    kanbanCards: new InMemoryKanbanCardRepository(),
    kanbanColumns: new InMemoryKanbanColumnRepository(),
    challenges: new InMemoryDailyChallengeRepository(),
    generatedQuizzes: new InMemoryGeneratedQuizRepository(),
    sectionWorks: new InMemorySectionWorkRepository(),
    ideas: new InMemoryIdeaCardRepository(),
    prompts: new InMemoryPromptRepository(),
  };
}

describe("ferramentas do sistema", () => {
  const toolbox = () => createSystemToolbox(repositories(), NOW, ZONE, () => "p1");

  it("encontra dias pelo texto das notas, ignorando acentos", async () => {
    expect(await toolbox().execute("buscar_dias", { texto: "recursao" })).toMatchObject({ total: 1, itens: [{ dia: 3 }] });
    expect(await toolbox().execute("buscar_dias", { texto: "inexistente" })).toMatchObject({ total: 0 });
  });

  it.each([
    "resumo_do_progresso", "buscar_dias", "buscar_kanban", "buscar_flashcards", "buscar_desafios", "buscar_erros",
    "buscar_quizzes", "buscar_trabalhos", "buscar_ideias", "buscar_prompts", "historico_de_estudo",
  ])("%s responde sem erro", async (name) => {
    expect(await toolbox().execute(name, {})).not.toHaveProperty("erro");
  });

  it("recusa argumentos inválidos e ferramentas desconhecidas", async () => {
    expect(await toolbox().execute("ver_dia", { dia: "três" })).toHaveProperty("erro");
    expect(await toolbox().execute("apagar_tudo", {})).toHaveProperty("erro");
  });

  it("propor não grava nada no banco", async () => {
    const repos = repositories();
    const box = createSystemToolbox(repos, NOW, ZONE, () => "p1");

    await box.execute("propor_card_kanban", { titulo: "Revisar recursão" });

    expect(box.proposals).toHaveLength(1);
    expect(await repos.kanbanCards.findAll()).toHaveLength(0);
  });
});

describe("propostas do chat", () => {
  const proposal: ChatProposal = { id: "p1", status: "pendente", tipo: "kanban", dados: { titulo: "Revisar recursão", descricao: null } };

  async function setup() {
    const threads = new InMemoryChatThreadRepository();
    const thread = await threads.create({ title: "t", assistantId: null, assistantName: "a" });
    await threads.addMessage(thread.id, "ASSISTANT", "Posso criar:" + encodeProposal(proposal));
    const repos = repositories();
    const deps = { ...repos, threads };
    const input = (decision: "confirmar" | "descartar") => ({ threadId: thread.id, proposalId: "p1", decision });
    return { threads, thread, repos, deps, input };
  }

  it("esconde um bloco que ainda está chegando no streaming", () => {
    expect(splitReply('Texto\n\n```devjr-acao\n{"id":"p').text).toBe("Texto");
  });

  it("troca o bloco por uma descrição ao mandar o histórico ao modelo", () => {
    const described = describeProposalsForModel("ok" + encodeProposal(proposal));
    expect(described).not.toContain("devjr-acao");
    expect(described).toContain("Situação: pendente");
  });

  it("confirmar cria o card uma única vez", async () => {
    const context = await setup();

    await resolveChatProposal(context.deps, context.input("confirmar"), NOW);
    await expect(resolveChatProposal(context.deps, context.input("confirmar"), NOW)).rejects.toThrow("já foi respondida");

    expect(await context.repos.kanbanCards.findAll()).toHaveLength(1);
    const [message] = await context.threads.findMessages(context.thread.id);
    expect(splitReply(message.content).proposals[0].status).toBe("criado");
  });

  it("dois cliques simultâneos criam um card só", async () => {
    const context = await setup();

    await Promise.allSettled([
      resolveChatProposal(context.deps, context.input("confirmar"), NOW),
      resolveChatProposal(context.deps, context.input("confirmar"), NOW),
    ]);

    expect(await context.repos.kanbanCards.findAll()).toHaveLength(1);
  });

  it("descartar não cria nada", async () => {
    const context = await setup();

    await resolveChatProposal(context.deps, context.input("descartar"), NOW);

    expect(await context.repos.kanbanCards.findAll()).toHaveLength(0);
  });

  it("volta para pendente se a criação falhar", async () => {
    const context = await setup();
    context.repos.kanbanCards.create = async () => {
      throw new Error("banco fora");
    };

    await expect(resolveChatProposal(context.deps, context.input("confirmar"), NOW)).rejects.toThrow("banco fora");

    const [message] = await context.threads.findMessages(context.thread.id);
    expect(splitReply(message.content).proposals[0].status).toBe("pendente");
  });
});
