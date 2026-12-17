import { describe, expect, it } from "vitest";
import { InMemoryChatProvider } from "@/adapters/in-memory-chat-provider";
import { InvalidInputError } from "@/domain/errors";
import { InMemoryChatUsageRepository } from "@/repositories/in-memory-chat-repositories";
import { InMemoryErrorNoteRepository, buildErrorNote } from "@/repositories/in-memory-error-note-repository";
import { InMemoryFlashcardRepository } from "@/repositories/in-memory-flashcard-repository";
import { InMemoryGeneratedQuizRepository } from "@/repositories/in-memory-generated-quiz-repositories";
import { InMemoryKanbanCardRepository } from "@/repositories/in-memory-kanban-card-repository";
import { InMemoryKanbanColumnRepository } from "@/repositories/in-memory-kanban-column-repository";
import { InMemoryStudyDayRepository, buildStudyDay } from "@/repositories/in-memory-study-day-repository";
import { parseDigest } from "@/services/lesson-digest";
import { analyzeLesson, saveLesson, type SaveLessonInput } from "@/use-cases/lesson-digest";

const COLUMNS = [
  { id: "PARA_ESTUDAR", label: "Para estudar" },
  { id: "revisar", label: "A revisar" },
];
const KNOWN = [{ id: "erro-1", title: "Esqueci o const no for...of", timesRepeated: 2 }];

function reply(overrides: Record<string, unknown>): string {
  return "```json\n" + JSON.stringify({ kanban: [], flashcards: [], erros: [], quiz: null, ...overrides }) + "\n```";
}

describe("parseDigest", () => {
  it("mantém a coluna sugerida quando ela existe e usa Para estudar quando a IA inventa uma", () => {
    const digest = parseDigest(
      reply({ kanban: [{ titulo: "Revisar switch", coluna: "revisar" }, { titulo: "Fazer exercício", coluna: "INVENTADA" }] }),
      COLUMNS,
      KNOWN,
    );

    expect(digest?.cards.map((card) => card.column)).toEqual(["revisar", "PARA_ESTUDAR"]);
  });

  it("só marca como repetido um erro que existe de verdade", () => {
    const digest = parseDigest(
      reply({
        erros: [
          { titulo: "const no for...of", explicacao: "faltou", categoria: "SINTAXE", repete: "erro-1" },
          { titulo: "case com string", explicacao: "tipo errado", categoria: "QUALQUER", repete: "nao-existe" },
        ],
      }),
      COLUMNS,
      KNOWN,
    );

    expect(digest?.errors.map((error) => [error.repeatsErrorId, error.category])).toEqual([
      ["erro-1", "SINTAXE"],
      [null, "OUTRO"],
    ]);
  });

  it("descarta itens malformados sem perder os bons", () => {
    const digest = parseDigest(
      reply({
        flashcards: [{ pergunta: "O que faz o break?", resposta: "Sai do switch." }, { pergunta: "" }, 7],
        quiz: {
          titulo: "Loops",
          perguntas: [
            { enunciado: "Qual o valor final?", alternativas: ["3", "4", "5"], certa: 1, explicacao: "Incrementa até 4." },
            { enunciado: "Índice fora", alternativas: ["a", "b"], certa: 9, explicacao: "inválida" },
          ],
        },
      }),
      COLUMNS,
      KNOWN,
    );

    expect(digest?.flashcards).toHaveLength(1);
    expect(digest?.quiz?.questions).toHaveLength(1);
    expect(digest?.quiz?.questions[0].correctOptionId).toBe("b");
  });

  it.each(["desculpe, não consegui", "{ quebrado", reply({})])("devolve null para %j", (text) => {
    expect(parseDigest(text, COLUMNS, KNOWN)).toBeNull();
  });
});

function setup() {
  return {
    studyDays: new InMemoryStudyDayRepository([buildStudyDay({ dayNumber: 7 })]),
    flashcards: new InMemoryFlashcardRepository(),
    errorNotes: new InMemoryErrorNoteRepository([buildErrorNote({ id: "erro-1", timesRepeated: 2 })]),
    generatedQuizzes: new InMemoryGeneratedQuizRepository(),
    kanbanCards: new InMemoryKanbanCardRepository(),
    kanbanColumns: new InMemoryKanbanColumnRepository([{ id: "revisar", label: "A revisar", position: 0 }]),
  };
}

function input(overrides: Partial<SaveLessonInput> = {}): SaveLessonInput {
  return { dayNumber: 7, cards: [], flashcards: [], errors: [], quiz: null, ...overrides };
}

const NOW = new Date("2026-12-17T12:00:00.000Z");
const ERROR = { description: "faltou o const", category: "SINTAXE" as const, codeWrong: null, codeRight: null };

describe("saveLesson", () => {
  it("cria o card na coluna escolhida", async () => {
    const deps = setup();
    await saveLesson(deps, input({ cards: [{ title: "Revisar switch", description: null, column: "revisar" }] }), NOW);

    expect((await deps.kanbanCards.findAll()).map((card) => card.column)).toEqual(["revisar"]);
  });

  it("liga o card ao dia escolhido, para aparecer na pasta da aula", async () => {
    const deps = setup();
    await saveLesson(deps, input({ cards: [{ title: "Revisar switch", description: null, column: "revisar" }] }), NOW);

    expect((await deps.kanbanCards.findAll())[0].origin?.studyDayId).toBe((await deps.studyDays.findAll())[0].id);
  });

  it("não grava nada se uma coluna escolhida não existe mais", async () => {
    const deps = setup();
    const cards = [
      { title: "ok", description: null, column: "revisar" },
      { title: "órfão", description: null, column: "apagada" },
    ];

    await expect(saveLesson(deps, input({ cards }), NOW)).rejects.toBeInstanceOf(InvalidInputError);
    expect(await deps.kanbanCards.findAll()).toEqual([]);
  });

  it("erro repetido soma no registro antigo em vez de criar outro", async () => {
    const deps = setup();
    const result = await saveLesson(
      deps,
      input({ errors: [{ ...ERROR, title: "de novo", repeatsErrorId: "erro-1" }, { ...ERROR, title: "novo", repeatsErrorId: null }] }),
      NOW,
    );

    expect(result).toMatchObject({ newErrors: 1, repeatedErrors: 1 });
    expect(await deps.errorNotes.findAll()).toHaveLength(2);
    expect((await deps.errorNotes.findById("erro-1"))?.timesRepeated).toBe(3);
  });

  it("não duplica flashcard que já existe no dia", async () => {
    const deps = setup();
    const flashcards = [{ question: "O que faz o break?", answer: "Sai do switch." }];
    await saveLesson(deps, input({ flashcards }), NOW);

    expect(await saveLesson(deps, input({ flashcards }), NOW)).toMatchObject({ flashcards: 0, skippedFlashcards: 1 });
  });

  it("exige o dia para flashcards, antes de gravar qualquer coisa", async () => {
    const deps = setup();
    const lesson = input({
      dayNumber: null,
      cards: [{ title: "Revisar", description: null, column: "revisar" }],
      flashcards: [{ question: "p?", answer: "r" }],
    });

    await expect(saveLesson(deps, lesson, NOW)).rejects.toBeInstanceOf(InvalidInputError);
    expect(await deps.kanbanCards.findAll()).toEqual([]);
  });

  it("salva o quiz como extra, ligado ao dia", async () => {
    const deps = setup();
    const quiz = {
      title: "Loops",
      questions: [{
        id: "q1", prompt: "Qual o valor final de opcao?", kind: "multipla" as const, code: null,
        options: [{ id: "a", text: "3" }, { id: "b", text: "4" }], correctOptionId: "b", explanation: "Vai até 4.", hint: null,
      }],
    };

    expect(await saveLesson(deps, input({ quiz }), NOW)).toMatchObject({ quizQuestions: 1 });
    expect((await deps.generatedQuizzes.findAll()).map((item) => item.kind)).toEqual(["EXTRA"]);
  });
});

describe("analyzeLesson", () => {
  const analyze = (provider: InMemoryChatProvider, usage = new InMemoryChatUsageRepository()) =>
    analyzeLesson({ ...setup(), provider, usage }, { material: "aula de loops", dayNumber: 7 }, NOW, "America/Sao_Paulo");

  it("manda as colunas (menos Feito) e os erros já registrados, e gasta uma mensagem do dia", async () => {
    const provider = new InMemoryChatProvider([reply({ flashcards: [{ pergunta: "O que faz o break?", resposta: "Sai." }] })]);
    const usage = new InMemoryChatUsageRepository();

    const analysis = await analyze(provider, usage);

    const request = provider.requests[0].turns[0].content;
    expect(request).toContain("revisar: A revisar");
    expect(request).not.toContain("FEITO:");
    expect(request).toContain("erro-1:");
    expect(analysis.suggestedDayNumber).toBe(7);
    expect(usage.countOn("2026-12-17")).toBe(1);
  });

  it("não grava nada antes da aprovação", async () => {
    const deps = setup();
    const provider = new InMemoryChatProvider([reply({ kanban: [{ titulo: "Revisar", coluna: "revisar" }] })]);

    await analyzeLesson({ ...deps, provider, usage: new InMemoryChatUsageRepository() }, { material: "x", dayNumber: null }, NOW, "America/Sao_Paulo");

    expect(await deps.kanbanCards.findAll()).toEqual([]);
  });

  it("libera a trava quando a IA falha", async () => {
    const usage = new InMemoryChatUsageRepository();

    await expect(analyze(new InMemoryChatProvider([], true, "generic"), usage)).rejects.toBeInstanceOf(InvalidInputError);
    expect(await usage.claim("2026-12-17", 40, NOW, NOW)).toBe("ok");
  });
});
