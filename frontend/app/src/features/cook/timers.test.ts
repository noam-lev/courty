import { describe, expect, it } from "vitest";
import { parseTimers, timerId, timersFor } from "./timers";

const t = (stepId: number, endsAt: number, recipeId = "r1") => ({ id: timerId(recipeId, stepId), recipeId, stepId, endsAt });

describe("timers", () => {
  it("parses saved timers and ignores bad data", () => {
    expect(parseTimers(null)).toEqual([]);
    expect(parseTimers("not json")).toEqual([]);
    expect(parseTimers('{"a":1}')).toEqual([]);
    expect(parseTimers(JSON.stringify([t(1, 5), { id: 3 }]))).toEqual([t(1, 5)]);
  });
  it("lists a recipe's timers soonest first", () => {
    expect(timersFor([t(2, 20), t(1, 10), t(1, 5, "other")], "r1").map((x) => x.stepId)).toEqual([1, 2]);
  });
});
