import { describe, expect, it } from "vitest";
import { planFlight, poseAt } from "@/components/features/mascot/mascot-flight";

describe("planFlight", () => {
  it.each([
    ["parachute", { x: -80, y: -600 }],
    ["glide", { x: -900, y: -450 }],
    ["jetpack", { x: -900, y: -40 }],
  ])("usa %s", (mode, from) => {
    expect(planFlight(from)?.mode).toBe(mode);
  });

  it("não voa se foi solto em casa", () => {
    expect(planFlight({ x: -5, y: -5 })).toBeNull();
  });

  it.each([{ x: -80, y: -600 }, { x: -900, y: -450 }, { x: -900, y: -40 }])("sai de onde foi solto e termina em casa", (from) => {
    const flight = planFlight(from);
    if (!flight) throw new Error("sem voo");
    expect(poseAt(flight, 0).x).toBeCloseTo(from.x);
    expect(poseAt(flight, 0).y).toBeCloseTo(from.y);
    expect(poseAt(flight, 1).x).toBeCloseTo(0);
    expect(poseAt(flight, 1).y).toBeCloseTo(0);
  });
});
