import type { Card, Ingredient, Recipe } from "../schema";
import type { ActiveTimer } from "../timer";

export interface RecipeRepository {
  getRecipe(id: string): Promise<Recipe | null>;
  getIngredient(id: string): Promise<Ingredient | null>;
  /** Published recipes matching the card, without the excluded ids. Order is random but stable per call. */
  listForCard(card: Card, options?: { excludeIds?: string[]; limit?: number }): Promise<Recipe[]>;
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
