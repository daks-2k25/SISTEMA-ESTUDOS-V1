import { describe, expect, it } from "vitest";
import type { KanbanBoard } from "@/domain/kanban";
import { buildKanbanCard } from "@/repositories/in-memory-kanban-card-repository";
import { findColumnOf, moveCardLocally, moveCardToColumnLocally } from "@/services/kanban-board";

const BOARD: KanbanBoard = {
  PARA_ESTUDAR: [buildKanbanCard({ id: "a" }), buildKanbanCard({ id: "b" }), buildKanbanCard({ id: "c" })],
  ESTUDANDO: [buildKanbanCard({ id: "d", column: "ESTUDANDO" })],
  PESQUISADO: [],
  FEITO: [],
};

function idsIn(board: KanbanBoard, column: keyof KanbanBoard): string[] {
  return board[column].map((card) => card.id);
}

describe("moveCardLocally", () => {
  it("reordena dentro da mesma coluna", () => {
    const board = moveCardLocally(BOARD, "a", "c");
    expect(idsIn(board, "PARA_ESTUDAR")).toEqual(["b", "c", "a"]);
  });

  it("move para outra coluna na posiÃ§Ã£o do card de destino", () => {
    const board = moveCardLocally(BOARD, "b", "d");

    expect(idsIn(board, "PARA_ESTUDAR")).toEqual(["a", "c"]);
    expect(idsIn(board, "ESTUDANDO")).toEqual(["b", "d"]);
    expect(board.ESTUDANDO[0].column).toBe("ESTUDANDO");
  });

  it("solta no fim de uma coluna vazia quando o alvo Ã© a prÃ³pria coluna", () => {
    const board = moveCardLocally(BOARD, "a", "FEITO");

    expect(idsIn(board, "FEITO")).toEqual(["a"]);
    expect(findColumnOf(board, "a")).toBe("FEITO");
  });

  it("nÃ£o muda nada para ids desconhecidos ou sem movimento", () => {
    expect(moveCardLocally(BOARD, "x", "a")).toBe(BOARD);
    expect(moveCardLocally(BOARD, "a", "a")).toBe(BOARD);
  });
});

describe("moveCardToColumnLocally", () => {
  it("leva o card para o fim da coluna escolhida", () => {
    const board = moveCardToColumnLocally(BOARD, "a", "ESTUDANDO");

    expect(board.ESTUDANDO.map((card) => card.id)).toEqual(["d", "a"]);
    expect(board.ESTUDANDO[1].column).toBe("ESTUDANDO");
    expect(board.PARA_ESTUDAR.map((card) => card.id)).toEqual(["b", "c"]);
  });

  it("não muda nada quando a coluna é a mesma", () => {
    expect(moveCardToColumnLocally(BOARD, "a", "PARA_ESTUDAR")).toBe(BOARD);
  });
});
