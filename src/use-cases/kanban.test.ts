import { describe, expect, it } from "vitest";
import { InvalidInputError, NotFoundError } from "@/domain/errors";
import { hasTooManyInProgress, type KanbanCardFields } from "@/domain/kanban";
import {
  InMemoryKanbanCardRepository,
  buildKanbanCard,
} from "@/repositories/in-memory-kanban-card-repository";
import { InMemoryStudyDayRepository, buildStudyDay } from "@/repositories/in-memory-study-day-repository";
import {
  createKanbanCard,
  createKanbanCardFromNote,
  deleteKanbanCard,
  getKanbanBoard,
  listKanbanCardsForStudyDay,
  moveKanbanCard,
  moveKanbanCardToColumn,
  updateKanbanCard,
} from "@/use-cases/kanban";

const FIELDS: KanbanCardFields = {
  title: "Closures",
  description: null,
  referenceUrl: null,
  sectionKey: "1",
  label: "dúvida",
  labelColor: "laranja",
};

function createRepository() {
  return new InMemoryKanbanCardRepository([
    buildKanbanCard({ id: "a", column: "PARA_ESTUDAR", position: 0 }),
    buildKanbanCard({ id: "b", column: "PARA_ESTUDAR", position: 1 }),
    buildKanbanCard({ id: "c", column: "FEITO", position: 0 }),
  ]);
}

function idsOf(cards: { id: string }[]): string[] {
  return cards.map((card) => card.id);
}

describe("kanban", () => {
  it("monta as 4 colunas na ordem das posições", async () => {
    const board = await getKanbanBoard(createRepository());

    expect(Object.keys(board)).toEqual(["PARA_ESTUDAR", "ESTUDANDO", "PESQUISADO", "FEITO"]);
    expect(idsOf(board.PARA_ESTUDAR)).toEqual(["a", "b"]);
    expect(board.ESTUDANDO).toEqual([]);
  });

  it("cria o card no fim da coluna", async () => {
    const repository = createRepository();

    const card = await createKanbanCard(repository, FIELDS, "PARA_ESTUDAR");

    expect(card).toMatchObject({ column: "PARA_ESTUDAR", position: 2, label: "dúvida" });
  });

  it("edita os campos de um card existente e recusa card inexistente", async () => {
    const repository = createRepository();

    const updated = await updateKanbanCard(repository, "a", { ...FIELDS, title: "Novo título" });

    expect(updated.title).toBe("Novo título");
    await expect(updateKanbanCard(repository, "x", FIELDS)).rejects.toBeInstanceOf(NotFoundError);
  });

  it("move entre colunas e reordena a coluna de origem", async () => {
    const repository = createRepository();

    await moveKanbanCard(repository, { cardId: "a", toColumn: "FEITO", orderedIds: ["c", "a"] });
    const board = await getKanbanBoard(repository);

    expect(idsOf(board.FEITO)).toEqual(["c", "a"]);
    expect(idsOf(board.PARA_ESTUDAR)).toEqual(["b"]);
    expect(board.PARA_ESTUDAR[0].position).toBe(0);
  });

  it("reordena dentro da mesma coluna", async () => {
    const repository = createRepository();

    await moveKanbanCard(repository, { cardId: "b", toColumn: "PARA_ESTUDAR", orderedIds: ["b", "a"] });

    expect(idsOf((await getKanbanBoard(repository)).PARA_ESTUDAR)).toEqual(["b", "a"]);
  });

  it("recusa uma ordem que não bate com a coluna de destino", async () => {
    const repository = createRepository();

    await expect(
      moveKanbanCard(repository, { cardId: "a", toColumn: "FEITO", orderedIds: ["a"] }),
    ).rejects.toBeInstanceOf(InvalidInputError);
  });

  it("remove o card e fecha o buraco nas posições", async () => {
    const repository = createRepository();

    await deleteKanbanCard(repository, "a");
    const board = await getKanbanBoard(repository);

    expect(idsOf(board.PARA_ESTUDAR)).toEqual(["b"]);
    expect(board.PARA_ESTUDAR[0].position).toBe(0);
  });
});

describe("cards vindos das notas do dia", () => {
  function createNoteRepositories() {
    return {
      kanbanCards: new InMemoryKanbanCardRepository(
        [buildKanbanCard({ id: "a", column: "PARA_ESTUDAR", position: 0 })],
        { "dia-12": 12 },
      ),
      studyDays: new InMemoryStudyDayRepository([buildStudyDay({ id: "dia-12", dayNumber: 12, courseLesson: 9 })]),
    };
  }

  it("cria o card no fim da coluna escolhida, ligado ao dia e à aula", async () => {
    const repositories = createNoteRepositories();

    const card = await createKanbanCardFromNote(repositories, {
      studyDayId: "dia-12",
      title: "Hoisting de let",
      detail: "Testar no console",
      column: "PARA_ESTUDAR",
    });

    expect(card).toMatchObject({
      title: "Hoisting de let",
      description: "Testar no console",
      column: "PARA_ESTUDAR",
      position: 1,
      origin: { studyDayId: "dia-12", dayNumber: 12, sourceLesson: 9 },
    });
  });

  it("recusa um dia que não existe", async () => {
    await expect(
      createKanbanCardFromNote(createNoteRepositories(), {
        studyDayId: "dia-99",
        title: "Dúvida",
        detail: null,
        column: "ESTUDANDO",
      }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it("lista só os cards do dia, na ordem das colunas e das posições", async () => {
    const origin = { studyDayId: "dia-12", dayNumber: 12, sourceLesson: 9 };
    const repository = new InMemoryKanbanCardRepository([
      buildKanbanCard({ id: "feito", column: "FEITO", position: 0, origin }),
      buildKanbanCard({ id: "outro-dia", column: "PARA_ESTUDAR", position: 0, origin: { ...origin, studyDayId: "dia-13" } }),
      buildKanbanCard({ id: "sem-dia", column: "PARA_ESTUDAR", position: 1 }),
      buildKanbanCard({ id: "estudar-2", column: "PARA_ESTUDAR", position: 3, origin }),
      buildKanbanCard({ id: "estudar-1", column: "PARA_ESTUDAR", position: 2, origin }),
    ]);

    const cards = await listKanbanCardsForStudyDay(repository, "dia-12");

    expect(idsOf(cards)).toEqual(["estudar-1", "estudar-2", "feito"]);
  });

  it("move para o fim de outra coluna e reordena a origem", async () => {
    const repository = createRepository();

    await moveKanbanCardToColumn(repository, "a", "FEITO");
    const board = await getKanbanBoard(repository);

    expect(idsOf(board.FEITO)).toEqual(["c", "a"]);
    expect(idsOf(board.PARA_ESTUDAR)).toEqual(["b"]);
    expect(board.PARA_ESTUDAR[0].position).toBe(0);
  });

  it("avisa quando Estudando passa de 3 cards", () => {
    expect(hasTooManyInProgress("ESTUDANDO", 3)).toBe(false);
    expect(hasTooManyInProgress("ESTUDANDO", 4)).toBe(true);
    expect(hasTooManyInProgress("PARA_ESTUDAR", 10)).toBe(false);
  });
});
