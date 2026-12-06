// Design tokens for courty. Source of truth for every color, font, radius and
// spacing value in the app. Screens use these tokens only, never raw values.
// The written design language is in ../DESIGN.md.

export type ColorScheme = 'light' | 'dark';

export interface Palette {
  /** App background. */
  background: string;
  /** Cards, sheets, inputs. */
  surface: string;
  /** Main text. */
  text: string;
  /** Secondary text: meta lines, hints. */
  textMuted: string;
  /** Main brand color: primary buttons, "easy" tag, progress. */
  primary: string;
  /** Text and icons on top of `primary`. */
  onPrimary: string;
  /** Soft sage green: secondary tags, ingredient chips, focus rings. */
  sage: string;
  /** Soft apricot: timers, warm highlights. Use sparingly. */
  apricot: string;
}

/** Palette "Cinnamon and sage" (קינמון ומרווה). */
export const colors: Record<ColorScheme, Palette> = {
  light: {
    background: '#F3E7DA',
    surface: '#FBF5EE',
    text: '#2E1E16',
    textMuted: '#76604F',
    primary: '#6B3F2A',
    onPrimary: '#FFFFFF',
    sage: '#7F9C6B',
    apricot: '#D4A07A',
  },
  dark: {
    background: '#17110D',
    surface: '#241A14',
    text: '#F1E4D6',
    textMuted: '#B39F8C',
    primary: '#C98A62',
    onPrimary: '#17110D',
    sage: '#A3BE8C',
    apricot: '#D9AE88',
  },
};

/** Fonts (both support Hebrew and English). Bold headings, soft rounded body. */
export const fonts = {
  heading: 'Secular One',
  body: 'Varela Round',
} as const;

/** Font sizes in points. Cooking mode uses the `step*` sizes. */
export const fontSize = {
  caption: 13,
  body: 16,
  cardTitle: 23,
  screenTitle: 30,
  stepTitle: 27,
  stepBody: 20,
} as const;

/** Very rounded shapes. */
export const radius = {
  sm: 12,
  md: 24,
  pill: 999,
} as const;

/** Spacing scale in points. */
export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

/** Minimum tap target sizes in points. */
export const touch = {
  min: 44,
  cooking: 56,
} as const;

/** Illustration set. Twemoji requires visible credit in the app (CC BY 4.0). */
export const illustrations = {
  set: 'twemoji',
  license: 'CC BY 4.0',
  credit: 'Illustrations: Twemoji by Twitter, Inc and other contributors, CC BY 4.0',
  source: 'https://github.com/jdecked/twemoji',
} as const;

export type Meal = 'breakfast' | 'lunch' | 'dinner';

/** Which meal the home screen is about, from the device's local hour. */
export function mealForHour(hour: number): Meal {
  if (hour >= 5 && hour < 11) return 'breakfast';
  if (hour >= 11 && hour < 17) return 'lunch';
  return 'dinner';
}

/**
 * Card deck: cards lie on top of each other, the ones underneath peek out on
 * the left. Swiping right (or the right arrow) goes to the next card: the top
 * card flies off to the right and reveals the one below. Swiping left (or the
 * left arrow) brings the previous card back. Used on the home screen and in
 * cooking mode.
 */
export const deck = {
  /** How many cards peek out under the top card. */
  peek: 3,
  /** Horizontal offset per card underneath, in points (toward the left). */
  peekOffset: 12,
  /** Rotation per card underneath, in degrees (counterclockwise). */
  peekRotate: -2,
  /** Scale per card underneath, so it never sticks out below the top card. */
  peekScaleStep: 0.05,
  /** Drag distance that flips a card, in points. */
  swipeThreshold: 60,
  /** Flip animation duration, in milliseconds. */
  durationMs: 380,
} as const;

/**
 * Card shadow, strong enough that a card stands out clearly from the
 * background. Dark mode adds a faint border because shadows barely show on dark.
 */
export const cardShadow: Record<ColorScheme, { border: string; shadow: string }> = {
  light: {
    border: 'rgba(46, 30, 22, 0.08)',
    shadow: '0 2px 5px rgba(46, 30, 22, 0.14), 0 14px 30px -8px rgba(46, 30, 22, 0.38)',
  },
  dark: {
    border: 'rgba(241, 228, 214, 0.12)',
    shadow: '0 2px 6px rgba(0, 0, 0, 0.5), 0 14px 30px -8px rgba(0, 0, 0, 0.7)',
  },
};
