import { describe, expect, it } from "vitest";
import { formatAmount, formatDuration, splitLines } from "./format";

describe("format", () => {
  it("formats amounts", () => {
    expect(formatAmount(400)).toBe("400");
    expect(formatAmount(1.5)).toBe("1.5");
    expect(formatAmount(2)).toBe("2");
    expect(formatAmount(12.4)).toBe("12");
  });
  it("formats durations, rounding up", () => {
    expect(formatDuration(480000)).toBe("08:00");
    expect(formatDuration(59001)).toBe("01:00");
    expect(formatDuration(-5)).toBe("00:00");
  });
  it("splits instructions by line", () => {
    expect(splitLines("a\n b \r\n\nc")).toEqual(["a", "b", "c"]);
    expect(splitLines("one")).toEqual(["one"]);
  });
});
