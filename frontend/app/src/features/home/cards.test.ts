import { describe, expect, it } from "vitest";
import { createInMemoryRecipeRepository, suggestMeal } from "@courty/core";
import { recipes, ingredients } from "@courty/content";
import { homeCards } from "./cards";

describe("homeCards", () => {
  it("builds easy, fast and elaborate for the meal", () => {
    const cards = homeCards("dinner");
    expect(cards.map((c) => c.id)).toEqual(["easy", "fast", "elaborate"]);
    expect(cards.every((c) => c.query.requireTags?.[0] === "dinner")).toBe(true);
  });
  it("gives three different dinner recipes from the real content", async () => {
    const repo = createInMemoryRecipeRepository(recipes, ingredients);
    const { picks } = await suggestMeal(repo, homeCards("dinner"), []);
    const ids = picks.map((p) => p.recipe?.id);
    expect(ids.every(Boolean)).toBe(true);
    expect(new Set(ids).size).toBe(3);
  });
});
