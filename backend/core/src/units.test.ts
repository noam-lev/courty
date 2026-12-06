import { describe, expect, it } from "vitest";
import { displayAmount, ingredientNameFor, toGrams, toMl } from "./units";

const flour = { densityGPerMl: 0.53 };
const butter = { densityGPerMl: 0.96, cupMode: "tablespoon_based" as const };

describe("piece", () => {
  it("shows fractions of a unit", () => {
    expect(displayAmount(0.25, "piece", undefined)).toMatchObject({ quantity: "¼", unit: "piece" });
    expect(displayAmount(0.5, "piece", undefined).quantity).toBe("½");
    expect(displayAmount(1.5, "piece", undefined).quantity).toBe("1½");
    expect(displayAmount(2, "piece", undefined).quantity).toBe("2");
    expect(displayAmount(4, "piece", undefined).unit).toBe("piece");
  });
  it("rounds odd values to a recognisable fraction", () => {
    expect(displayAmount(0.33, "piece", undefined).quantity).toBe("⅓");
    expect(displayAmount(2.9, "piece", undefined).quantity).toBe("3");
  });
});

describe("metric", () => {
  it("rounds like a recipe", () => {
    expect(displayAmount(237, "g", flour).quantity).toBe("235");
    expect(displayAmount(33.3, "g", flour).quantity).toBe("33");
    expect(displayAmount(7.2, "ml", undefined).quantity).toBe("7");
  });
  it("switches to kg and l from 1000", () => {
    expect(displayAmount(1500, "g", flour)).toMatchObject({ quantity: "1.5", unit: "kg" });
    expect(displayAmount(1000, "ml", undefined)).toMatchObject({ quantity: "1", unit: "l" });
  });
  it("turns tiny weights into a pinch", () => {
    expect(displayAmount(1, "g", undefined)).toMatchObject({ quantity: "", unit: "pinch" });
    expect(displayAmount(2, "g", undefined).unit).toBe("g");
  });
});

describe("us", () => {
  it("uses cups, tbsp and tsp for volumes", () => {
    expect(displayAmount(240, "ml", undefined, "us")).toMatchObject({ quantity: "1", unit: "cup" });
    expect(displayAmount(120, "ml", undefined, "us")).toMatchObject({ quantity: "½", unit: "cup" });
    expect(displayAmount(30, "ml", undefined, "us")).toMatchObject({ quantity: "2", unit: "tbsp" });
    expect(displayAmount(5, "ml", undefined, "us")).toMatchObject({ quantity: "1", unit: "tsp" });
    expect(displayAmount(1.2, "ml", undefined, "us")).toMatchObject({ quantity: "¼", unit: "tsp" });
  });
  it("converts weights through density", () => {
    // 125 g flour at 0.53 g/ml is about 236 ml, one cup
    expect(displayAmount(125, "g", flour, "us")).toMatchObject({ quantity: "1", unit: "cup" });
  });
  it("uses spoons for ingredients marked tablespoon_based", () => {
    expect(displayAmount(115, "g", butter, "us").unit).toBe("tbsp");
  });
  it("keeps grams when density is unknown", () => {
    expect(displayAmount(200, "g", undefined, "us")).toMatchObject({ quantity: "200", unit: "g" });
  });
  it("never rounds a small amount down to zero", () => {
    expect(displayAmount(0.1, "ml", undefined, "us").quantity).toBe("¼");
  });
  it("leaves pieces alone", () => {
    expect(displayAmount(2, "piece", undefined, "us")).toMatchObject({ quantity: "2", unit: "piece" });
  });
});

describe("conversions", () => {
  it("converts g and ml through density", () => {
    expect(toMl(100, "g", 0.5)).toBe(200);
    expect(toGrams(200, "ml", 0.5)).toBe(100);
    expect(toMl(100, "g", undefined)).toBeNull();
    expect(toGrams(3, "piece", 1)).toBeNull();
  });
});

describe("ingredientNameFor", () => {
  const lemon = { names: { he: "לימון", en: "lemon" }, plural: { he: "לימונים", en: "lemons" } };
  const flour = { names: { he: "קמח", en: "flour" } };
  it("is singular up to 1 and plural above", () => {
    expect(ingredientNameFor(lemon, 0.25, "en")).toBe("lemon");
    expect(ingredientNameFor(lemon, 0.5, "he")).toBe("לימון");
    expect(ingredientNameFor(lemon, 1, "en")).toBe("lemon");
    expect(ingredientNameFor(lemon, 1.5, "en")).toBe("lemons");
    expect(ingredientNameFor(lemon, 2, "he")).toBe("לימונים");
  });
  it("ignores ingredients without a plural", () => {
    expect(ingredientNameFor(flour, 300, "en")).toBe("flour");
  });
  it("works with displayAmount", () => {
    expect(ingredientNameFor(lemon, displayAmount(1.5, "piece", undefined).value, "en")).toBe("lemons");
  });
});
