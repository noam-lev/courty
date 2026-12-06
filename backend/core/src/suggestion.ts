import type { RecipeRepository } from "./ports";
import type { Card, Recipe } from "./schema";

export interface MealPick {
  card: Card;
  /** Null when no published recipe matches this card at all. */
  recipe: Recipe | null;
  /** True when every matching recipe was already seen, so a seen one is shown again. */
  recycled: boolean;
}

export interface MealSuggestion {
  /** One pick per card, in the same order as the cards that were passed in. */
  picks: MealPick[];
  /** Pass this back on the next call so "three new ones" does not repeat these. Keep it in memory or in Storage. */
  seenIds: string[];
}

/**
 * How many candidates to ask the repository for per card. A bounded number keeps this working against a real
 * database (no "load everything", and `Infinity` does not survive JSON). The repository returns them in random order.
 */
const CANDIDATE_LIMIT = 30;

/**
 * Meal suggestion: one recipe per card, and the recipes in one set are always different from each other,
 * even when cards overlap (for example "fast" also matches some "easy" recipes).
 * Recipes in `seenIds` are skipped. When a card has nothing unseen left, it falls back to a seen recipe (`recycled`).
 */
export async function suggestMeal(
  repo: RecipeRepository,
  cards: Card[],
  seenIds: string[] = [],
): Promise<MealSuggestion> {
  const seen = new Set(seenIds);

  const pools = await Promise.all(
    cards.map(async (card, index) => ({
      card,
      index,
      unseen: await repo.listForCard(card, { excludeIds: [...seen], limit: CANDIDATE_LIMIT }),
      all: await repo.listForCard(card, { limit: CANDIDATE_LIMIT }),
    })),
  );

  // Cards with fewer options choose first, so a wide card cannot take the only recipe a narrow card has.
  const order = [...pools].sort((a, b) => a.unseen.length - b.unseen.length || a.all.length - b.all.length || a.index - b.index);

  // Prefer recipes that fit few cards, so a wide card does not use up what narrow cards need next time.
  const fits = new Map<string, number>();
  for (const pool of pools) for (const r of pool.all) fits.set(r.id, (fits.get(r.id) ?? 0) + 1);
  const rarest = (list: Recipe[], chosen: Set<string>): Recipe | undefined =>
    list.filter((r) => !chosen.has(r.id)).reduce<Recipe | undefined>(
      (best, r) => (best === undefined || (fits.get(r.id) ?? 0) < (fits.get(best.id) ?? 0) ? r : best),
      undefined,
    );

  const chosen = new Set<string>();
  const picks = new Array<MealPick>(cards.length);
  for (const pool of order) {
    const fresh = rarest(pool.unseen, chosen);
    const recipe = fresh ?? rarest(pool.all, chosen) ?? null;
    if (recipe) chosen.add(recipe.id);
    picks[pool.index] = { card: pool.card, recipe, recycled: recipe !== null && fresh === undefined };
  }

  return { picks, seenIds: [...new Set([...seenIds, ...chosen])] };
}
