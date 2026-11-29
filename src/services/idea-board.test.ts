import { describe, expect, it } from "vitest";
import { buildIdeaCard } from "@/repositories/in-memory-idea-card-repository";
import { groupIdeas } from "@/services/idea-board";
import { moveCardToColumnLocally } from "@/services/kanban-board";

describe("ordenação das ideias", () => {
  it("coloca alta antes de média antes de baixa, e a mais antiga primeiro no empate", () => {
    const board = groupIdeas([
      buildIdeaCard({ id: "media", priority: "MEDIA" }),
      buildIdeaCard({ id: "baixa", priority: "BAIXA" }),
      buildIdeaCard({ id: "alta-nova", priority: "ALTA", createdAt: new Date("2026-11-25T00:00:00.000Z") }),
      buildIdeaCard({ id: "alta-antiga", priority: "ALTA", createdAt: new Date("2026-11-01T00:00:00.000Z") }),
    ]);

    expect(board.IDEIAS.map((card) => card.id)).toEqual(["alta-antiga", "alta-nova", "media", "baixa"]);
  });

  it("reaproveita o movimento genérico do quadro de estudos", () => {
    const board = groupIdeas([buildIdeaCard({ id: "a" }), buildIdeaCard({ id: "b", column: "FEITO" })]);

    const moved = moveCardToColumnLocally(board, "a", "FEITO");

    expect(moved.IDEIAS).toEqual([]);
    expect(moved.FEITO.map((card) => card.id)).toEqual(["b", "a"]);
    expect(moved.FEITO[1].column).toBe("FEITO");
  });
});
