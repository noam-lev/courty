import { describe, expect, it } from "vitest";
import { createInMemoryRecipeRepository, sampleCards, sampleIngredients, sampleRecipes, suggestMeal } from "./index";
import type { Recipe } from "./index";

function recipe(id: string, effort: Recipe["effort"], totalMin: number): Recipe {
  return { ...sampleRecipes[0]!, id, effort, times: { prepMin: 0, cookMin: totalMin, totalMin } };
}

// 3 easy (all also fast), 3 fast-only, 3 elaborate
const pool: Recipe[] = [
  recipe("e1", "quick", 10), recipe("e2", "quick", 12), recipe("e3", "quick", 14),
  recipe("m1", "medium", 25), recipe("m2", "medium", 28), recipe("m3", "medium", 29),
  recipe("x1", "elaborate", 60), recipe("x2", "elaborate", 70), recipe("x3", "elaborate", 80),
];
const repoOf = (recipes: Recipe[]) => createInMemoryRecipeRepository(recipes, sampleIngredients);
const ids = (s: { picks: { recipe: Recipe | null }[] }) => s.picks.map((p) => p.recipe?.id);

describe("suggestMeal", () => {
  it("returns one pick per card, in card order, all different", async () => {
    const s = await suggestMeal(repoOf(pool), sampleCards);
    expect(s.picks.map((p) => p.card.id)).toEqual(["easy", "fast", "elaborate"]);
    expect(new Set(ids(s)).size).toBe(3);
    expect(s.picks.every((p) => !p.recycled)).toBe(true);
  });

  it("keeps the set different even when cards overlap and one recipe fits two cards", async () => {
    const tiny = [recipe("only-easy", "quick", 10), recipe("fast-2", "medium", 20), recipe("long", "elaborate", 60)];
    const s = await suggestMeal(repoOf(tiny), sampleCards);
    expect(ids(s)).toEqual(["only-easy", "fast-2", "long"]);
  });

  it("never repeats earlier recipes while unseen ones exist", async () => {
    const repo = repoOf(pool);
    let seen: string[] = [];
    const all: string[] = [];
    for (let i = 0; i < 3; i++) {
      const s = await suggestMeal(repo, sampleCards, seen);
      all.push(...(ids(s) as string[]));
      seen = s.seenIds;
      expect(s.picks.every((p) => !p.recycled)).toBe(true);
    }
    expect(new Set(all).size).toBe(9);
  });

  it("recycles seen recipes when a card runs out, still without repeating inside a set", async () => {
    const repo = repoOf(pool);
    const first = await suggestMeal(repo, sampleCards, ["e1", "e2", "e3", "m1", "m2", "m3", "x1", "x2", "x3"]);
    expect(first.picks.every((p) => p.recycled)).toBe(true);
    expect(new Set(ids(first)).size).toBe(3);
  });

  it("returns a null recipe for a card with no matches", async () => {
    const s = await suggestMeal(repoOf([recipe("e1", "quick", 10)]), sampleCards);
    expect(s.picks.find((p) => p.card.id === "elaborate")?.recipe).toBeNull();
    expect(s.picks.find((p) => p.card.id === "easy")?.recipe?.id).toBe("e1");
  });

  it("does not return drafts", async () => {
    const s = await suggestMeal(repoOf([{ ...recipe("d", "quick", 10), status: "draft" }]), sampleCards);
    expect(s.picks.map((p) => p.recipe)).toEqual([null, null, null]);
  });
});
