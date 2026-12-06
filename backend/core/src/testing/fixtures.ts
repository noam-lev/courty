import type { Card, Ingredient, Recipe } from "../schema";

// Small sample data for building screens before the real catalog exists. Not the real content.
export const sampleIngredients: Ingredient[] = [
  { id: "eggs", names: { he: "ביצים", en: "eggs" }, category: "eggs", tags: ["vegetarian"], allergens: ["eggs"], substitutes: [] },
  { id: "tomato", names: { he: "עגבנייה", en: "tomato" }, category: "vegetables", tags: ["vegan"], allergens: [], substitutes: [] },
  { id: "pasta", names: { he: "פסטה", en: "pasta" }, category: "grains", densityGPerMl: 0.6, tags: ["vegan"], allergens: ["gluten"], substitutes: [] },
  { id: "olive-oil", names: { he: "שמן זית", en: "olive oil" }, category: "oils", densityGPerMl: 0.92, tags: ["vegan"], allergens: [], substitutes: [] },
];

const base = { status: "published", source: { type: "manual", url: null, credit: null }, tags: [], allergens: [], image: null } as const;

export const sampleRecipes: Recipe[] = [
  {
    ...base, id: "quick-shakshuka", title: { he: "שקשוקה מהירה", en: "Quick shakshuka" },
    times: { prepMin: 5, cookMin: 10, totalMin: 15 }, effort: "quick", servings: 2,
    tags: ["vegetarian"], allergens: ["eggs"],
    ingredients: [
      { ref: "eggs", amount: 4, unit: "piece", substitutes: [] },
      { ref: "tomato", amount: 3, unit: "piece", substitutes: [] },
    ],
    steps: [
      { id: 1, text: { he: "מחממים מחבת על אש בינונית.", en: "Heat a pan over medium heat." }, timer: null, equipment: [] },
      { id: 2, text: { he: "מבשלים את העגבניות 8 דקות.", en: "Cook the tomatoes for 8 minutes." }, timer: { durationSec: 480 }, equipment: [] },
      { id: 3, text: { he: "מוסיפים ביצים ומכסים.", en: "Add the eggs and cover." }, timer: { durationSec: 240 }, equipment: [] },
    ],
  },
  {
    ...base, id: "garlic-pasta", title: { he: "פסטה עם שמן זית", en: "Olive oil pasta" },
    times: { prepMin: 5, cookMin: 15, totalMin: 20 }, effort: "medium", servings: 2,
    tags: ["vegan"], allergens: ["gluten"],
    ingredients: [
      { ref: "pasta", amount: 200, unit: "g", substitutes: [] },
      { ref: "olive-oil", amount: 30, unit: "ml", substitutes: [] },
    ],
    steps: [
      { id: 1, text: { he: "מבשלים פסטה לפי ההוראות.", en: "Cook the pasta as directed." }, timer: { durationSec: 600 }, equipment: [] },
      { id: 2, text: { he: "מערבבים עם שמן זית.", en: "Toss with olive oil." }, timer: null, equipment: [] },
    ],
  },
  {
    ...base, id: "tomato-egg-bake", title: { he: "אפיית ביצים ועגבניות" },
    times: { prepMin: 15, cookMin: 40, totalMin: 55 }, effort: "elaborate", servings: 4,
    tags: ["vegetarian"], allergens: ["eggs"],
    ingredients: [
      { ref: "eggs", amount: 6, unit: "piece", substitutes: [] },
      { ref: "tomato", amount: 6, unit: "piece", substitutes: [] },
    ],
    steps: [
      { id: 1, text: { he: "חותכים עגבניות לפרוסות.", en: "Slice the tomatoes." }, timer: null, equipment: [] },
      { id: 2, text: { he: "אופים 40 דקות.", en: "Bake for 40 minutes." }, timer: { durationSec: 2400 }, equipment: ["oven"] },
    ],
  },
];

export const sampleCards: Card[] = [
  { id: "easy", title: { he: "קל להכנה", en: "Easy" }, query: { effort: ["quick"] } },
  { id: "fast", title: { he: "מהיר", en: "Fast" }, query: { maxTotalMin: 30 } },
  { id: "elaborate", title: { he: "מושקע", en: "Elaborate" }, query: { effort: ["elaborate"] } },
];
