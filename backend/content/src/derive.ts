import type { Ingredient } from "@courty/core";

// Tags and allergens computed from a recipe's ingredients (SPEC.md 6.1, 7.5). The recipe file must declare
// exactly these, so a "vegan" recipe with an egg is an error. Candidate to move into backend/core (B04).

export const KOSHER_TAGS = ["kosher-dairy", "kosher-meat", "kosher-parve"] as const;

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

  const meat = any("kosher-meat");
  const dairy = any("kosher-dairy");
  if (meat && dairy) errors.push("mixes kosher-meat and kosher-dairy ingredients");
  else if (meat) tags.push("kosher-meat");
  else if (dairy) tags.push("kosher-dairy");
  else if (all("kosher-parve")) tags.push("kosher-parve");

  const allergens = [...new Set(ingredients.flatMap((i) => i.allergens))].sort();
  return { tags, allergens, errors };
}
