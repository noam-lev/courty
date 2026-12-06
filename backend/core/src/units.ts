import { resolveText } from "./language";
import type { Ingredient, Language, Unit } from "./schema";

// Unit conversion and amount formatting (SPEC.md 7.4). Amounts are stored in one internal metric unit
// (g, ml, piece); this turns them into what a cook expects to read. Pure functions, no UI text:
// the app maps `DisplayUnit` to a translated label (with plural forms) in `frontend/i18n`.

export type UnitSystem = "metric" | "us";

/** What the screen shows next to the quantity. `pinch` has no quantity ("a pinch of salt"). */
export type DisplayUnit = "g" | "kg" | "ml" | "l" | "tsp" | "tbsp" | "cup" | "pinch" | "piece";

export interface DisplayAmount {
  /** The number as a cook would read it, using ASCII digits and vulgar fractions: "250", "1.5", "1½", "¼". Empty for a pinch. */
  quantity: string;
  unit: DisplayUnit;
  /** The rounded number behind `quantity`, in `unit` (0 for a pinch). */
  value: number;
}

// US customary volumes in millilitres.
export const ML_PER_TSP = 4.92892;
export const ML_PER_TBSP = 14.7868;
export const ML_PER_CUP = 236.588;

/** Below this many grams a seasoning is "a pinch". */
const PINCH_UNDER_G = 2;

/** Volume in ml for an amount, or null when a weight cannot be converted because the density is unknown. */
export function toMl(amount: number, unit: Unit, densityGPerMl: number | undefined): number | null {
  if (unit === "ml") return amount;
  if (unit === "g") return densityGPerMl ? amount / densityGPerMl : null;
  return null;
}

/** Weight in grams for an amount, or null when a volume cannot be converted because the density is unknown. */
export function toGrams(amount: number, unit: Unit, densityGPerMl: number | undefined): number | null {
  if (unit === "g") return amount;
  if (unit === "ml") return densityGPerMl ? amount * densityGPerMl : null;
  return null;
}

const FRACTIONS: Record<string, string> = {
  "1/8": "⅛", "1/4": "¼", "1/3": "⅓", "1/2": "½", "2/3": "⅔", "3/4": "¾",
};
// Fractions a cook recognises, with their value, for rounding.
const CANDIDATES: [number, string][] = [
  [0, ""], [1 / 8, "1/8"], [1 / 4, "1/4"], [1 / 3, "1/3"], [1 / 2, "1/2"], [2 / 3, "2/3"], [3 / 4, "3/4"], [1, ""],
];

/** Rounds to the nearest whole, half, third, quarter (and eighth when allowed). Returns the rounded value and its text. */
function toFractionText(value: number, allowEighths: boolean): { value: number; text: string } {
  const whole = Math.floor(value);
  const frac = value - whole;
  let best = { diff: Infinity, val: 0, key: "" };
  for (const [v, key] of CANDIDATES) {
    if (key === "1/8" && !allowEighths) continue;
    const diff = Math.abs(frac - v);
    if (diff < best.diff - 1e-9) best = { diff, val: v, key };
  }
  const total = whole + best.val;
  const carry = best.val === 1 ? 1 : 0; // the fraction rounded up to the next whole
  const w = whole + carry;
  const f = carry ? "" : FRACTIONS[best.key] ?? "";
  const text = w === 0 ? f : f ? `${w}${f}` : String(w);
  return { value: total, text };
}

/** Plain number for metric: halves under 10, whole under 50, fives above. Trailing zeros removed. */
function niceMetric(value: number): number {
  if (value < 10) return Math.round(value * 2) / 2;
  if (value < 50) return Math.round(value);
  return Math.round(value / 5) * 5;
}

const plain = (n: number) => String(Math.round(n * 100) / 100);

function metric(value: number, base: "g" | "ml"): DisplayAmount {
  const big: DisplayUnit = base === "g" ? "kg" : "l";
  if (value >= 1000) {
    const v = Math.round((value / 1000) * 100) / 100;
    return { quantity: plain(v), unit: big, value: v };
  }
  const v = niceMetric(value);
  return { quantity: plain(v), unit: base, value: v };
}

function usVolume(ml: number, cupMode: Ingredient["cupMode"]): DisplayAmount {
  const spoonOnly = cupMode === "tablespoon_based";
  if (ml < ML_PER_TBSP) {
    const r = toFractionText(ml / ML_PER_TSP, true);
    const value = r.value === 0 ? 0.25 : r.value; // never show zero
    return { quantity: r.value === 0 ? "¼" : r.text, unit: "tsp", value };
  }
  if (spoonOnly || ml < ML_PER_CUP / 4) {
    const r = toFractionText(ml / ML_PER_TBSP, false);
    return { quantity: r.text, unit: "tbsp", value: r.value };
  }
  const r = toFractionText(ml / ML_PER_CUP, false);
  return { quantity: r.text, unit: "cup", value: r.value };
}

/**
 * Turns a stored amount into a display amount.
 * - `piece` stays a count (fractions like ¼ and ½ are kept).
 * - Metric: g and ml, with kg and l from 1000, rounded the way a recipe writes them.
 * - US: volumes in tsp, tbsp and cup. Weights become volumes through the ingredient's density; without a density
 *   a weight stays in grams, because guessing would be wrong.
 * - Tiny weights of a seasoning (under 2 g) are "a pinch" in both systems.
 */
export function displayAmount(
  amount: number,
  unit: Unit,
  ingredient: Pick<Ingredient, "densityGPerMl" | "cupMode"> | undefined,
  system: UnitSystem = "metric",
): DisplayAmount {
  if (!(amount > 0)) return { quantity: "0", unit: unit === "piece" ? "piece" : unit, value: 0 };

  if (unit === "piece") {
    const r = toFractionText(amount, false);
    return { quantity: r.text === "" ? "¼" : r.text, unit: "piece", value: r.value || 0.25 };
  }

  if (unit === "g" && amount < PINCH_UNDER_G) return { quantity: "", unit: "pinch", value: 0 };

  if (system === "us") {
    const ml = toMl(amount, unit, ingredient?.densityGPerMl);
    if (ml !== null) return usVolume(ml, ingredient?.cupMode);
  }
  return metric(amount, unit);
}

/**
 * The ingredient name to show next to a displayed amount, in the right number: up to 1 (including ¼ and ½)
 * is singular, above 1 is plural. Ingredients without a `plural` (flour, oil) always use their name.
 * Takes the `value` from `displayAmount`, so the text and the name always agree.
 */
export function ingredientNameFor(
  ingredient: Pick<Ingredient, "names" | "plural">,
  value: number,
  lang: Language,
): string {
  const form = value > 1 && ingredient.plural ? ingredient.plural : ingredient.names;
  return resolveText(form, lang).text;
}
