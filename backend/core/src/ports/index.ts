import type { Card, Ingredient, Recipe } from "../schema";
import type { ActiveTimer } from "../timer";

export interface RecipeRepository {
  getRecipe(id: string): Promise<Recipe | null>;
  getIngredient(id: string): Promise<Ingredient | null>;
  /**
   * Published recipes matching the card, in random order, without the excluded ids, at most `limit` (default 3).
   * A server adapter should filter, exclude and limit in the query, not in memory.
   */
  listForCard(card: Card, options?: { excludeIds?: string[]; limit?: number }): Promise<Recipe[]>;
  /** Several ingredients in one call, so a recipe screen does not make one request per ingredient. Unknown ids are skipped. */
  getIngredients(ids: string[]): Promise<Ingredient[]>;
}

export interface Storage {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
}

export interface ScreenAwake {
  /** Keep the screen on while cooking. Returns a function that releases it. */
  acquire(): Promise<() => void>;
}

export interface Notifier {
  /** Schedule a notification for the timer's end time. */
  scheduleTimerEnd(timer: ActiveTimer): Promise<void>;
  cancel(timerId: string): Promise<void>;
}
