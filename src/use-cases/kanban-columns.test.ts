import { describe, expect, it } from "vitest";
import { InvalidInputError, NotFoundError } from "@/domain/errors";
import { MAX_CUSTOM_COLUMNS } from "@/domain/kanban";
import { InMemoryKanbanCardRepository, buildKanbanCard } from "@/repositories/in-memory-kanban-card-repository";
import { InMemoryKanbanColumnRepository } from "@/repositories/in-memory-kanban-column-repository";
import { getKanbanBoard } from "@/use-cases/kanban";
import {
  createKanbanColumn,
  deleteKanbanColumn,
  listKanbanColumns,
  renameKanbanColumn,
  requireKanbanColumn,
} from "@/use-cases/kanban-columns";

const existing = () => new InMemoryKanbanColumnRepository([{ id: "revisar", label: "Revisar", position: 0 }]);

describe("abas do Kanban", () => {
  it("coloca as abas criadas entre Pesquisado e Feito", async () => {
    const columns = existing();
    await createKanbanColumn(columns, "  Travado  ");

    expect((await listKanbanColumns(columns)).map((column) => column.label)).toEqual([
      "Para estudar", "Estudando", "Pesquisado", "Revisar", "Travado", "Feito",
    ]);
  });

  it.each(["revisar", "FEITO", " Estudando "])("recusa nome repetido: %s", async (label) => {
    await expect(createKanbanColumn(existing(), label)).rejects.toBeInstanceOf(InvalidInputError);
  });

  it("recusa passar do limite de abas", async () => {
    const columns = new InMemoryKanbanColumnRepository(
      Array.from({ length: MAX_CUSTOM_COLUMNS }, (_, position) => ({ id: "a" + position, label: "Aba " + position, position })),
    );

    await expect(createKanbanColumn(columns, "Mais uma")).rejects.toBeInstanceOf(InvalidInputError);
  });

  it("renomeia só abas criadas", async () => {
    const columns = existing();
    await renameKanbanColumn(columns, "revisar", "Revisar depois");

    expect((await columns.findAll())[0].label).toBe("Revisar depois");
    await expect(renameKanbanColumn(columns, "FEITO", "Pronto")).rejects.toBeInstanceOf(NotFoundError);
  });

  it("ao excluir uma aba, os cards dela vão para o fim de Para estudar", async () => {
    const columns = existing();
    const cards = new InMemoryKanbanCardRepository([
      buildKanbanCard({ id: "a", position: 0 }),
      buildKanbanCard({ id: "b", column: "revisar", position: 0 }),
      buildKanbanCard({ id: "c", column: "revisar", position: 1 }),
    ]);

    await deleteKanbanColumn({ columns, cards }, "revisar");

    expect((await getKanbanBoard(cards)).PARA_ESTUDAR.map((card) => card.id)).toEqual(["a", "b", "c"]);
    expect(await columns.findAll()).toEqual([]);
  });

  it("não exclui as abas fixas", async () => {
    await expect(deleteKanbanColumn({ columns: existing(), cards: new InMemoryKanbanCardRepository() }, "FEITO")).rejects.toBeInstanceOf(NotFoundError);
  });

  it("só aceita mover card para aba que existe", async () => {
    await expect(requireKanbanColumn(existing(), "revisar")).resolves.toBeUndefined();
    await expect(requireKanbanColumn(existing(), "FEITO")).resolves.toBeUndefined();
    await expect(requireKanbanColumn(existing(), "sumiu")).rejects.toBeInstanceOf(NotFoundError);
  });
});
