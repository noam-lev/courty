// Pure helpers for step timers. Timers store the end time (CLAUDE.md rule 6), so they survive reloads.
import type { ActiveTimer } from "@courty/core";

export const TIMERS_KEY = "timers";

export function parseTimers(raw: string | null): ActiveTimer[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter(
      (t): t is ActiveTimer =>
        typeof t === "object" && t !== null && typeof t.id === "string" && typeof t.recipeId === "string" && typeof t.stepId === "number" && typeof t.endsAt === "number",
    );
  } catch {
    return [];
  }
}

/** Timers of one recipe, soonest first. */
export function timersFor(timers: ActiveTimer[], recipeId: string): ActiveTimer[] {
  return timers.filter((t) => t.recipeId === recipeId).sort((a, b) => a.endsAt - b.endsAt);
}

export function timerId(recipeId: string, stepId: number): string {
  return `${recipeId}:${stepId}`;
}
