import { describe, expect, it } from "vitest";
import { InMemoryChatProvider } from "@/adapters/in-memory-chat-provider";
import { InMemoryChatUsageRepository } from "@/repositories/in-memory-chat-repositories";
import { InMemoryGeneratedQuizRepository, InMemoryQuizErrorLinkRepository } from "@/repositories/in-memory-generated-quiz-repositories";
import { InMemoryFlashcardRepository } from "@/repositories/in-memory-flashcard-repository";
import { InMemoryKanbanCardRepository } from "@/repositories/in-memory-kanban-card-repository";
import { buildStudyDay, InMemoryStudyDayRepository } from "@/repositories/in-memory-study-day-repository";
import { buildQuiz, buildQuizQuestion } from "@/services/quiz-fixtures";
import { submitGeneratedQuizAttempt } from "@/use-cases/generated-quizzes";
import { dismissErrorFlashcard, saveErrorFlashcard, suggestErrorFlashcard } from "@/use-cases/error-flashcards";
import { generateReinforcementQuiz, getCyclePanels, type CyclePanelDependencies, type ReinforcementDependencies } from "@/use-cases/quiz-cycles";

const NOW = new Date("2026-12-10T15:00:00.000Z");

function reinforcementReply(prompt: string): string {
  return "Aqui:\n```json\n" + JSON.stringify({
    courseLesson: 1,
    title: "Novo",
    questions: [{ id: "n1", prompt, options: [{ id: "a", text: "A" }, { id: "b", text: "B" }], correctOptionId: "a", explanation: "x" }],
  }) + "\n```";
}

async function setup(provider = new InMemoryChatProvider([reinforcementReply("Pergunta totalmente nova sobre escopo")])) {
  const kanbanCards = new InMemoryKanbanCardRepository();
  const deps: ReinforcementDependencies & CyclePanelDependencies = {
    flashcards: new InMemoryFlashcardRepository(),
    kanbanCards,
    studyDays: new InMemoryStudyDayRepository([buildStudyDay({ dayNumber: 1 })]),
    generatedQuizzes: new InMemoryGeneratedQuizRepository(),
    errorLinks: new InMemoryQuizErrorLinkRepository(kanbanCards),
    provider,
    usage: new InMemoryChatUsageRepository(),
  };
  const quiz = await deps.generatedQuizzes.create({
    studyDayId: "dia-1",
    kind: "EXTRA",
    topic: "Escopo",
    title: "Escopo",
    quiz: buildQuiz({ questions: [buildQuizQuestion({ id: "q1", prompt: "P1" }), buildQuizQuestion({ id: "q2", prompt: "P2" })] }),
    sourceQuizId: null,
  });
  await submitGeneratedQuizAttempt({ ...deps, kanbanCards }, quiz.id, { q1: "a", q2: "a" });
  return { deps, quiz, kanbanCards };
}

async function dismissAll(deps: ReinforcementDependencies, kanbanCards: InMemoryKanbanCardRepository) {
  for (const card of await kanbanCards.findAll()) await dismissErrorFlashcard(deps.errorLinks, card.id);
}

describe("painel do ciclo do quiz", () => {
  it("mostra quantos cards de erro já foram estudados (coluna Feito) e libera só no fim", async () => {
    const { deps, kanbanCards } = await setup();
    const [first, second] = await kanbanCards.findAll();

    expect((await getCyclePanels(deps))[0].status).toMatchObject({ total: 2, studied: 0, unlocked: false });

    await kanbanCards.placeInColumn("FEITO", [first.id]);
    expect((await getCyclePanels(deps))[0].status).toMatchObject({ studied: 1, pending: 1, unlocked: false });

    await kanbanCards.placeInColumn("FEITO", [first.id, second.id]);
    expect((await getCyclePanels(deps))[0].status).toMatchObject({ studied: 2, flashcardsPending: 2, unlocked: false });

    await dismissAll(deps, kanbanCards);
    expect((await getCyclePanels(deps))[0].status).toMatchObject({ studied: 2, unlocked: true });
  });

  it("não conta card apagado e avisa quantos foram removidos", async () => {
    const { deps, kanbanCards } = await setup();
    const [first, second] = await kanbanCards.findAll();
    await kanbanCards.delete(first.id);
    await kanbanCards.placeInColumn("FEITO", [second.id]);
    await dismissAll(deps, kanbanCards);

    expect((await getCyclePanels(deps))[0].status).toMatchObject({ total: 2, studied: 1, removed: 1, unlocked: true });
  });
});

describe("quiz de reforço", () => {
  it("fica bloqueado até estudar todos os cards", async () => {
    const { deps, quiz } = await setup();

    await expect(generateReinforcementQuiz(deps, quiz.id, NOW, "America/Sao_Paulo")).rejects.toThrow("Estude todos os cards");
  });

  it("gera só perguntas novas depois de liberado e reaproveita o reforço ainda não feito", async () => {
    const { deps, quiz, kanbanCards } = await setup();
    await kanbanCards.placeInColumn("FEITO", (await kanbanCards.findAll()).map((card) => card.id));
    await dismissAll(deps, kanbanCards);

    const { quizId } = await generateReinforcementQuiz(deps, quiz.id, NOW, "America/Sao_Paulo");

    const reinforcement = await deps.generatedQuizzes.findById(quizId);
    expect(reinforcement).toMatchObject({ kind: "REFORCO", sourceQuizId: quiz.id, topic: "Escopo" });
    expect(reinforcement?.quiz.questions.map((question) => question.prompt)).toEqual(["Pergunta totalmente nova sobre escopo"]);
    const again = await generateReinforcementQuiz(deps, quiz.id, NOW, "America/Sao_Paulo");
    expect(again.quizId).toBe(quizId);
  });

  it("recusa quando o Gemini repete uma pergunta antiga", async () => {
    const repeated = new InMemoryChatProvider([reinforcementReply("P1")]);
    const { deps, quiz, kanbanCards } = await setup(repeated);
    await kanbanCards.placeInColumn("FEITO", (await kanbanCards.findAll()).map((card) => card.id));
    await dismissAll(deps, kanbanCards);

    await expect(generateReinforcementQuiz(deps, quiz.id, NOW, "America/Sao_Paulo")).rejects.toThrow("repetiu perguntas");
  });

  it("avisa quando falta a chave do Gemini", async () => {
    const { deps, quiz, kanbanCards } = await setup(new InMemoryChatProvider([], false));
    await kanbanCards.placeInColumn("FEITO", (await kanbanCards.findAll()).map((card) => card.id));
    await dismissAll(deps, kanbanCards);

    await expect(generateReinforcementQuiz(deps, quiz.id, NOW, "America/Sao_Paulo")).rejects.toThrow("Chat indisponível");
  });
});

describe("flashcards dos erros", () => {
  async function studiedSetup(provider?: InMemoryChatProvider) {
    const context = await setup(provider);
    const cards = await context.kanbanCards.findAll();
    await context.kanbanCards.placeInColumn("FEITO", cards.map((card) => card.id));
    const save = (cardId: string, question: string) =>
      saveErrorFlashcard(context.deps, { cardId, question, answer: "Resposta" }, NOW);
    return { ...context, cards, save };
  }

  it("mantém o reforço travado com tudo estudado e flashcard por acertar", async () => {
    const { deps, quiz, cards, save } = await studiedSetup();
    await save(cards[0].id, "Frente um");
    await save(cards[1].id, "Frente dois");

    await expect(generateReinforcementQuiz(deps, quiz.id, NOW, "America/Sao_Paulo")).rejects.toThrow("Acerte os flashcards");
  });

  it("libera só depois de acertar cada flashcard uma vez", async () => {
    const { deps, cards, save } = await studiedSetup();
    await save(cards[0].id, "Frente um");
    await save(cards[1].id, "Frente dois");
    const [first, second] = await deps.flashcards.findAll();

    await deps.errorLinks.markFlashcardPassed(first.id, NOW);
    expect((await getCyclePanels(deps))[0].status).toMatchObject({ flashcardsDone: 1, unlocked: false });

    await deps.errorLinks.markFlashcardPassed(second.id, NOW);
    expect((await getCyclePanels(deps))[0].status).toMatchObject({ flashcardsDone: 2, unlocked: true });
  });

  it("dispensar um flashcard tira ele da trava", async () => {
    const { deps, cards, save } = await studiedSetup();
    await save(cards[0].id, "Frente um");
    const [first] = await deps.flashcards.findAll();
    await deps.errorLinks.markFlashcardPassed(first.id, NOW);
    await dismissErrorFlashcard(deps.errorLinks, cards[1].id);

    expect((await getCyclePanels(deps))[0].status.unlocked).toBe(true);
  });

  it("flashcards dispensados não liberam se ainda falta estudar no Kanban", async () => {
    const { deps, kanbanCards } = await setup();
    await dismissAll(deps, kanbanCards);

    expect((await getCyclePanels(deps))[0].status).toMatchObject({ pending: 2, flashcardsPending: 0, unlocked: false });
  });

  it("não cria um segundo flashcard para o mesmo erro", async () => {
    const { deps, cards, save } = await studiedSetup();
    await save(cards[0].id, "Frente um");

    await expect(save(cards[0].id, "Outra frente")).rejects.toThrow("já tem um flashcard");
    expect(await deps.flashcards.count()).toBe(1);
  });

  it("devolve a sugestão da IA", async () => {
    const provider = new InMemoryChatProvider(['{"frente": "O que é escopo?", "verso": "Onde a variável existe."}']);
    const { deps, cards } = await studiedSetup(provider);

    const suggestion = await suggestErrorFlashcard(deps, { cardId: cards[0].id, avoid: null }, NOW, "America/Sao_Paulo");

    expect(suggestion).toEqual({ question: "O que é escopo?", answer: "Onde a variável existe." });
  });

  it("orienta a escrever à mão quando a IA devolve lixo", async () => {
    const { deps, cards } = await studiedSetup(new InMemoryChatProvider(["não sei"]));

    await expect(suggestErrorFlashcard(deps, { cardId: cards[0].id, avoid: null }, NOW, "America/Sao_Paulo")).rejects.toThrow("escrever o flashcard à mão");
  });
});
