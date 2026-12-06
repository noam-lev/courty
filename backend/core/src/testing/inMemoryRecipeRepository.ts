import type { RecipeRepository } from "../ports";
import type { Card, Ingredient, Recipe } from "../schema";

export function createInMemoryRecipeRepository(
  recipes: Recipe[],
  ingredients: Ingredient[],
  random: () => number = Math.random,
): RecipeRepository {
  return {
    async getRecipe(id) {
      return recipes.find((r) => r.id === id) ?? null;
    },
    async getIngredient(id) {
      return ingredients.find((i) => i.id === id) ?? null;
    },
    async getIngredients(ids) {
      return ingredients.filter((i) => ids.includes(i.id));
    },
    async listForCard(card: Card, options = {}) {
      const { effort, maxTotalMin, requireTags } = card.query;
      const excluded = new Set(options.excludeIds ?? []);
      const matches = recipes.filter(
        (r) =>
          r.status === "published" &&
          !excluded.has(r.id) &&
          (effort === undefined || effort.includes(r.effort)) &&
          (maxTotalMin === undefined || r.times.totalMin <= maxTotalMin) &&
          (requireTags === undefined || requireTags.every((t) => r.tags.includes(t))),
      );
      const shuffled = [...matches].sort(() => random() - 0.5);
      return shuffled.slice(0, options.limit ?? 3);
    },
  };
}
