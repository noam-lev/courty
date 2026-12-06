/** Timers store the end time, not the remaining time (CLAUDE.md rule 6). All times are epoch milliseconds. */
export interface ActiveTimer {
  id: string;
  recipeId: string;
  stepId: number;
  endsAt: number;
}

export function startTimer(id: string, recipeId: string, stepId: number, durationSec: number, now: number): ActiveTimer {
  return { id, recipeId, stepId, endsAt: now + durationSec * 1000 };
}

export function remainingMs(timer: ActiveTimer, now: number): number {
  return Math.max(0, timer.endsAt - now);
}

export function isFinished(timer: ActiveTimer, now: number): boolean {
  return now >= timer.endsAt;
}
