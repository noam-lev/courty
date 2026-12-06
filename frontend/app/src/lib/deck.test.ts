import { describe, expect, it } from "vitest";
import { levelOf, nextIndex, prevIndex } from "./deck";

describe("deck index math", () => {
  it("goes next and previous, and stops at the ends when not circular", () => {
    expect(nextIndex(0, 3, false)).toBe(1);
    expect(nextIndex(2, 3, false)).toBeNull();
    expect(prevIndex(0, 3, false)).toBeNull();
    expect(prevIndex(2, 3, false)).toBe(1);
  });
  it("wraps when circular", () => {
    expect(nextIndex(2, 3, true)).toBe(0);
    expect(prevIndex(0, 3, true)).toBe(2);
  });
  it("a single card never moves", () => {
    expect(nextIndex(0, 1, true)).toBeNull();
    expect(prevIndex(0, 1, true)).toBeNull();
  });
  it("levels: top is 0, below pile up, linear deck keeps past cards flown off", () => {
    expect([0, 1, 2].map((i) => levelOf(i, 0, 3, false))).toEqual([0, 1, 2]);
    expect([0, 1, 2].map((i) => levelOf(i, 1, 3, false))).toEqual([-1, 0, 1]);
    expect([0, 1, 2].map((i) => levelOf(i, 1, 3, true))).toEqual([-1, 0, 1]);
    expect([0, 1, 2].map((i) => levelOf(i, 0, 3, true))).toEqual([0, 1, -1]);
  });
});
