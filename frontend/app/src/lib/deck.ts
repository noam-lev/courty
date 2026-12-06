// Pure math for the card deck, kept apart from React so it can be tested.
import { deck } from "@courty/ui-tokens";

export interface LevelStyle {
  x: number;
  rotate: number;
  scale: number;
  opacity: number;
}

/**
 * Where a card sits at a given level. Level 0 is the top card, 1..peek peek out below it.
 * Level -1 (and anything lower) is "flown off to the right", waiting to come back on a swipe left.
 */
export function levelStyle(level: number, width: number): LevelStyle {
  // Invisible at rest, so no edge of it shows at the screen side; it fades in while it is dragged back.
  if (level < 0) return { x: width * 1.4, rotate: 8, scale: 1, opacity: 0 };
  return {
    x: -deck.peekOffset * level,
    rotate: deck.peekRotate * level,
    scale: 1 - deck.peekScaleStep * level,
    opacity: level <= deck.peek ? 1 : 0,
  };
}

/** Level of item `i` when `index` is on top. Circular decks wrap around. */
export function levelOf(i: number, index: number, count: number, circular: boolean): number {
  if (!circular) return i - index;
  const d = (((i - index) % count) + count) % count;
  // The last card before the top one waits on the right (level -1), the others pile up below.
  return d === count - 1 && count > 1 ? -1 : d;
}

export function nextIndex(index: number, count: number, circular: boolean): number | null {
  if (index + 1 < count) return index + 1;
  return circular && count > 1 ? 0 : null;
}

export function prevIndex(index: number, count: number, circular: boolean): number | null {
  if (index > 0) return index - 1;
  return circular && count > 1 ? count - 1 : null;
}
