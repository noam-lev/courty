import { describe, expect, it } from "vitest";
import {
  RecipeSchema, IngredientSchema, CardSchema, resolveText, startTimer, remainingMs, isFinished,
  createInMemoryRecipeRepository, sampleRecipes, sampleIngredients, sampleCards,
} from "./index";

describe("fixtures match the schema", () => {
  it("recipes, ingredients and cards parse", () => {
    sampleRecipes.forEach((r) => expect(RecipeSchema.safeParse(r).success).toBe(true));
    sampleIngredients.forEach((i) => expect(IngredientSchema.safeParse(i).success).toBe(true));
    sampleCards.forEach((c) => expect(CardSchema.safeParse(c).success).toBe(true));
  });
  it("rejects a recipe with a non-metric unit", () => {
    const bad = { ...sampleRecipes[0], ingredients: [{ ref: "eggs", amount: 1, unit: "cup" }] };
    expect(RecipeSchema.safeParse(bad).success).toBe(false);
  });
  it("rejects text without any language", () => {
    expect(RecipeSchema.safeParse({ ...sampleRecipes[0], title: {} }).success).toBe(false);
  });
});

describe("resolveText", () => {
  it("returns the requested language", () => {
    expect(resolveText({ he: "א", en: "a" }, "en")).toEqual({ text: "a", isFallback: false });
  });
  it("falls back and flags it", () => {
    expect(resolveText({ he: "א" }, "en")).toEqual({ text: "א", isFallback: true });
  });
});

describe("timer", () => {
  it("stores the end time and computes remaining from it", () => {
    const t = startTimer("t1", "r", 1, 60, 1000);
    expect(t.endsAt).toBe(61000);
    expect(remainingMs(t, 31000)).toBe(30000);
    expect(isFinished(t, 61000)).toBe(true);
    expect(remainingMs(t, 99999)).toBe(0);
  });
});

describe("in-memory repository", () => {
  const repo = createInMemoryRecipeRepository(sampleRecipes, sampleIngredients, () => 0.5);
  it("gets recipes and ingredients", async () => {
    expect((await repo.getRecipe("quick-shakshuka"))?.id).toBe("quick-shakshuka");
    expect(await repo.getRecipe("nope")).toBeNull();
    expect((await repo.getIngredient("eggs"))?.id).toBe("eggs");
  });
  it("lists by card and honors exclude", async () => {
    const fast = sampleCards.find((c) => c.id === "fast")!;
    expect((await repo.listForCard(fast)).map((r) => r.id).sort()).toEqual(["garlic-pasta", "quick-shakshuka"]);
    expect((await repo.listForCard(fast, { excludeIds: ["garlic-pasta"] })).map((r) => r.id)).toEqual(["quick-shakshuka"]);
  });
  it("never returns drafts", async () => {
    const draftRepo = createInMemoryRecipeRepository([{ ...sampleRecipes[0]!, status: "draft" }], sampleIngredients);
    expect(await draftRepo.listForCard(sampleCards[1]!)).toEqual([]);
  });
});

describe("step title", () => {
  it("is optional and needs a language when present", () => {
    const withTitle = { ...sampleRecipes[0], steps: [{ ...sampleRecipes[0]!.steps[0], title: { he: "מחממים", en: "Heat up" } }] };
    expect(RecipeSchema.safeParse(withTitle).success).toBe(true);
    expect(RecipeSchema.safeParse({ ...withTitle, steps: [{ ...withTitle.steps[0], title: {} }] }).success).toBe(false);
    expect(RecipeSchema.safeParse(sampleRecipes[0]).success).toBe(true);
  });
});

describe("getIngredients", () => {
  it("returns the known ingredients in one call and skips unknown ids", async () => {
    const repo = createInMemoryRecipeRepository(sampleRecipes, sampleIngredients);
    expect((await repo.getIngredients(["eggs", "nope", "tomato"])).map((i) => i.id).sort()).toEqual(["eggs", "tomato"]);
  });
});
