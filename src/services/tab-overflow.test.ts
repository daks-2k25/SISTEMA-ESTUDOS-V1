import { describe, expect, it } from "vitest";
import { countFittingTabs } from "@/services/tab-overflow";

describe("countFittingTabs", () => {
  it.each([
    [[100, 100, 100], 320, 3],
    [[100, 100, 100], 316, 3],
    [[100, 100, 100], 315, 2],
    [[100, 100, 100], 208, 2],
    [[100, 100, 100], 99, 0],
    [[100, 100, 100], -20, 0],
    [[], 500, 0],
  ])("abas %j em %ipx mostram %i", (widths, available, expected) => {
    expect(countFittingTabs(widths, 8, available)).toBe(expected);
  });

  it("para na primeira aba que não cabe, mantendo a ordem", () => {
    expect(countFittingTabs([100, 300, 50], 8, 200)).toBe(1);
  });
});
