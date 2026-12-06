import type { Ingredient } from "@courty/core";

// Tags and allergens computed from a recipe's ingredients (SPEC.md 6.1, 7.5). The recipe file must declare
// exactly these, so a "vegan" recipe with an egg is an error. Candidate to move into backend/core (B04).

/** Meat / dairy / parve is a group of its own, separate from the "kosher" tag. */
export const MEAT_DAIRY_TAGS = ["dairy", "meat", "parve"] as const;

export interface Derived {
  tags: string[];
  allergens: string[];
  errors: string[];
}

export function deriveFromIngredients(ingredients: Ingredient[]): Derived {
  const errors: string[] = [];
  const all = (tag: string) => ingredients.length > 0 && ingredients.every((i) => i.tags.includes(tag));
  const any = (tag: string) => ingredients.some((i) => i.tags.includes(tag));

  const tags: string[] = [];
  if (all("vegan")) tags.push("vegan");
  if (all("vegetarian")) tags.push("vegetarian");
  if (all("gluten-free")) tags.push("gluten-free");

  if (all("kosher")) tags.push("kosher");

  const meat = any("meat");
  const dairy = any("dairy");
  if (meat && dairy) errors.push("mixes meat and dairy ingredients");
  else if (meat) tags.push("meat");
  else if (dairy) tags.push("dairy");
  else if (all("parve")) tags.push("parve");

  const allergens = [...new Set(ingredients.flatMap((i) => i.allergens))].sort();
  return { tags, allergens, errors };
}
