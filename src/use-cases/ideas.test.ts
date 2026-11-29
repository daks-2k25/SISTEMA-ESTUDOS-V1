import { describe, expect, it } from "vitest";
import { NotFoundError } from "@/domain/errors";
import type { IdeaCardFields } from "@/domain/idea";
import { InMemoryIdeaCardRepository, buildIdeaCard } from "@/repositories/in-memory-idea-card-repository";
import { createIdea, deleteIdea, getIdeaBoard, moveIdea, updateIdea } from "@/use-cases/ideas";

const NOW = new Date("2026-11-28T15:00:00.000Z");

const FIELDS: IdeaCardFields = {
  title: "Exportar resumo semanal",
  detail: null,
  category: "AUTOMACAO",
  priority: "ALTA",
};

function createRepository() {
  return new InMemoryIdeaCardRepository(
    [
      buildIdeaCard({ id: "a", priority: "BAIXA", createdAt: new Date("2026-11-01T00:00:00.000Z") }),
      buildIdeaCard({ id: "b", priority: "ALTA", createdAt: new Date("2026-11-05T00:00:00.000Z") }),
      buildIdeaCard({ id: "c", priority: "ALTA", createdAt: new Date("2026-11-02T00:00:00.000Z") }),
      buildIdeaCard({ id: "d", column: "FEITO" }),
    ],
    () => NOW,
  );
}

function idsOf(cards: { id: string }[]): string[] {
  return cards.map((card) => card.id);
}

describe("quadro de ideias", () => {
  it("monta as 4 colunas, ordenando por prioridade e depois pela data de criação", async () => {
    const board = await getIdeaBoard(createRepository());

    expect(Object.keys(board)).toEqual(["IDEIAS", "AVALIANDO", "VOU_FAZER", "FEITO"]);
    expect(idsOf(board.IDEIAS)).toEqual(["c", "b", "a"]);
    expect(idsOf(board.FEITO)).toEqual(["d"]);
  });

  it("cria a ideia na coluna escolhida", async () => {
    const repository = createRepository();

    const card = await createIdea(repository, FIELDS, "AVALIANDO");

    expect(card).toMatchObject({ ...FIELDS, column: "AVALIANDO", position: 0, createdAt: NOW });
  });

  it("move para outra coluna e não faz nada se for a mesma", async () => {
    const repository = createRepository();

    expect(await moveIdea(repository, "a", "VOU_FAZER")).toMatchObject({ column: "VOU_FAZER", position: 0 });
    expect(await moveIdea(repository, "d", "FEITO")).toMatchObject({ column: "FEITO" });
    expect(idsOf((await getIdeaBoard(repository)).VOU_FAZER)).toEqual(["a"]);
  });

  it("edita os campos e mantém a coluna", async () => {
    const repository = createRepository();

    const card = await updateIdea(repository, "a", { ...FIELDS, title: "Novo título" });

    expect(card).toMatchObject({ title: "Novo título", priority: "ALTA", column: "IDEIAS" });
  });

  it("exclui e recusa ideia inexistente", async () => {
    const repository = createRepository();

    await deleteIdea(repository, "a");

    expect(await repository.findById("a")).toBeNull();
    await expect(deleteIdea(repository, "a")).rejects.toBeInstanceOf(NotFoundError);
    await expect(moveIdea(repository, "zzz", "FEITO")).rejects.toBeInstanceOf(NotFoundError);
  });
});
