import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  createInMemoryRecipeRepository,
  IngredientSchema,
  RecipeSchema,
  sampleCards,
  suggestMeal,
  type LocalizedText,
} from "@courty/core";
import recipeFiles from "../dist/recipeFiles.json";
import { allergens, equipment, glossary, ingredients, recipes, tags } from "./index";
import { deriveFromIngredients, MEAT_DAIRY_TAGS } from "./derive";
import { assetFileName, isValidImageRef } from "./images";
import recipesJson from "../dist/recipes.json";
import ingredientsJson from "../dist/ingredients.json";

const assetsDir = join(dirname(fileURLToPath(import.meta.url)), "..", "assets", "recipes");

// Content checks that run before merge. B04 (backend/tools/validate) can take these over.

const ingredientById = new Map(ingredients.map((i) => [i.id, i]));
const tagById = new Map(tags.map((t) => [t.id, t]));
const allergenIds = new Set(allergens.map((a) => a.id));
const equipmentIds = new Set(equipment.map((e) => e.id));
const derivedTagIds = new Set(tags.filter((t) => t.derived).map((t) => t.id));

/** Recipes whose effort is set by hand against the SPEC 7.2 default. Add an id here with a comment why. */
const EFFORT_OVERRIDES = new Set<string>();

const bothLanguages = (t: LocalizedText | undefined) => t === undefined || (!!t.he && !!t.en);

function duplicates(ids: string[]): string[] {
  return ids.filter((id, i) => ids.indexOf(id) !== i);
}

describe("schemas", () => {
  it.each((recipesJson as { id: string }[]).map((r) => [r.id, r]))("recipe %s matches the core schema", (_id, raw) => {
    const result = RecipeSchema.safeParse(raw);
    expect(result.success ? [] : result.error.issues).toEqual([]);
  });

  it("every ingredient matches the core schema", () => {
    const bad = (ingredientsJson as { id: string }[]).filter((raw) => !IngredientSchema.safeParse(raw).success);
    expect(bad.map((b) => b.id)).toEqual([]);
  });
});

describe("dictionaries", () => {
  it("ids are unique in every dictionary", () => {
    for (const list of [recipes, ingredients, tags, allergens, equipment, glossary]) {
      expect(duplicates(list.map((x) => x.id))).toEqual([]);
    }
  });

  it("every dictionary entry has Hebrew and English", () => {
    const missing = [
      ...ingredients.filter((i) => !bothLanguages(i.names) || i.substitutes.some((s) => !bothLanguages(s.note))),
      ...tags.filter((t) => !bothLanguages(t.names)),
      ...allergens.filter((a) => !bothLanguages(a.names)),
      ...equipment.filter((e) => !bothLanguages(e.names)),
      ...glossary.filter((g) => !bothLanguages(g.term) || !bothLanguages(g.definition)),
    ].map((x) => x.id);
    expect(missing).toEqual([]);
  });

  it("ingredients use only derived tags, known allergens and existing substitutes", () => {
    const problems = ingredients.flatMap((i) => [
      ...i.tags.filter((t) => !derivedTagIds.has(t)).map((t) => `${i.id}: tag ${t} is not a derived tag`),
      ...i.allergens.filter((a) => !allergenIds.has(a)).map((a) => `${i.id}: unknown allergen ${a}`),
      ...i.substitutes.filter((s) => !ingredientById.has(s.ref)).map((s) => `${i.id}: unknown substitute ${s.ref}`),
      ...i.substitutes
        .flatMap((s) => s.tagsAllowedFor)
        .filter((t) => !tagById.has(t))
        .map((t) => `${i.id}: unknown tag ${t} in substitute`),
    ]);
    expect(problems).toEqual([]);
  });

  it("ingredient tags do not contradict each other or the allergens", () => {
    const problems = ingredients.flatMap((i) => {
      const has = (t: string) => i.tags.includes(t);
      const out: string[] = [];
      if (MEAT_DAIRY_TAGS.filter(has).length !== 1) out.push(`${i.id}: needs exactly one of meat, dairy, parve`);
      if (has("vegan") && !has("vegetarian")) out.push(`${i.id}: vegan but not vegetarian`);
      if (has("gluten-free") && i.allergens.includes("gluten")) out.push(`${i.id}: gluten-free with gluten`);
      if (!has("kosher")) out.push(`${i.id}: missing kosher tag`);
      if (i.allergens.includes("milk") && !has("dairy")) out.push(`${i.id}: milk but not dairy`);
      if (has("vegan") && i.allergens.some((a) => ["milk", "eggs", "fish", "shellfish", "molluscs"].includes(a))) {
        out.push(`${i.id}: vegan with an animal allergen`);
      }
      if (i.category === "meat" && (!has("meat") || has("vegetarian"))) out.push(`${i.id}: meat tags`);
      if (i.category === "fish" && (has("vegetarian") || !i.allergens.includes("fish"))) out.push(`${i.id}: fish tags`);
      return out;
    });
    expect(problems).toEqual([]);
  });
});

describe("recipes", () => {
  it("each file is named after its recipe id", () => {
    expect(recipes.map((r) => r.id)).toEqual(recipeFiles);
  });

  it.each(recipes.map((r) => [r.id, r]))("%s: text in both languages", (_id, r) => {
    const texts = [r.title, ...r.steps.map((s) => s.title), ...r.steps.map((s) => s.text), ...r.steps.map((s) => s.timer?.label), ...r.ingredients.map((i) => i.note)];
    expect(texts.every(bothLanguages)).toBe(true);
  });

  it.each(recipes.map((r) => [r.id, r]))("%s: references exist", (_id, r) => {
    const problems = [
      ...r.ingredients.filter((i) => !ingredientById.has(i.ref)).map((i) => `ingredient ${i.ref}`),
      ...r.ingredients.flatMap((i) => i.substitutes).filter((s) => !ingredientById.has(s)).map((s) => `substitute ${s}`),
      ...r.tags.filter((t) => !tagById.has(t)).map((t) => `tag ${t}`),
      ...r.allergens.filter((a) => !allergenIds.has(a)).map((a) => `allergen ${a}`),
      ...r.steps.flatMap((s) => s.equipment).filter((e) => !equipmentIds.has(e)).map((e) => `equipment ${e}`),
    ];
    expect(problems).toEqual([]);
  });

  it.each(recipes.map((r) => [r.id, r]))("%s: tags and allergens match the ingredients", (_id, r) => {
    const derived = deriveFromIngredients(r.ingredients.map((i) => ingredientById.get(i.ref)!).filter(Boolean));
    expect(derived.errors).toEqual([]);
    const declaredDerived = r.tags.filter((t) => derivedTagIds.has(t)).sort();
    expect(declaredDerived).toEqual([...derived.tags].sort());
    expect([...r.allergens].sort()).toEqual(derived.allergens);
  });

  it.each(recipes.map((r) => [r.id, r]))("%s: steps, times and effort are consistent", (_id, r) => {
    expect(r.steps.map((s) => s.id)).toEqual(r.steps.map((_, i) => i + 1));
    expect(r.times.totalMin).toBeGreaterThanOrEqual(r.times.prepMin + r.times.cookMin);
    if (!EFFORT_OVERRIDES.has(r.id)) {
      // SPEC 7.2 default: easy up to 15 minutes, quick up to 30, elaborate beyond.
      const expected = r.times.totalMin <= 15 ? "quick" : r.times.totalMin <= 30 ? "medium" : "elaborate";
      expect(r.effort).toBe(expected);
    }
  });
});

describe("illustrations and meals", () => {
  it.each(recipes.map((r) => [r.id, r]))("%s: image is a valid reference and its asset file exists", (_id, r) => {
    expect(isValidImageRef(r.image)).toBe(true);
    const file = assetFileName(r.image);
    if (file !== null) expect(existsSync(join(assetsDir, file)), `${file} in assets/recipes/`).toBe(true);
  });

  it("every recipe has at least one meal tag", () => {
    const mealIds = new Set(tags.filter((t) => t.kind === "meal").map((t) => t.id));
    expect(recipes.filter((r) => !r.tags.some((t) => mealIds.has(t))).map((r) => r.id)).toEqual([]);
  });

  // The home screen follows the time of day with `requireTags: [meal]` on each card.
  const repo = createInMemoryRecipeRepository(recipes, ingredients);
  const cardFor = (meal: string, card: (typeof sampleCards)[number]) => ({ ...card, query: { ...card.query, requireTags: [meal] } });

  it.each(["lunch", "dinner"])("every card has at least three %s candidates", async (meal) => {
    for (const card of sampleCards) {
      expect((await repo.listForCard(cardFor(meal, card), { limit: 100 })).length, `${meal}/${card.id}`).toBeGreaterThanOrEqual(3);
    }
  });

  it("breakfast has candidates for the easy and fast cards (no elaborate breakfast yet, the app shows an empty state)", async () => {
    for (const id of ["easy", "fast"]) {
      const card = sampleCards.find((c) => c.id === id)!;
      expect((await repo.listForCard(cardFor("breakfast", card), { limit: 100 })).length, id).toBeGreaterThanOrEqual(3);
    }
  });
});

describe("meal suggestion over the real catalog", () => {
  const repo = createInMemoryRecipeRepository(recipes, ingredients);

  it("every card has at least five candidates", async () => {
    for (const card of sampleCards) {
      const candidates = await repo.listForCard(card, { limit: 100 });
      expect(candidates.length, card.id).toBeGreaterThanOrEqual(5);
    }
  });

  it("five rounds of 'three new ones' never repeat or run dry", async () => {
    let seenIds: string[] = [];
    for (let round = 0; round < 5; round++) {
      const { picks, seenIds: next } = await suggestMeal(repo, sampleCards, seenIds);
      expect(picks.every((p) => p.recipe !== null && !p.recycled)).toBe(true);
      seenIds = next;
    }
    expect(new Set(seenIds).size).toBe(15);
  });
});

describe("plural names", () => {
  const countedInPieces = new Set(
    recipes.flatMap((r) => r.ingredients.filter((l) => l.unit === "piece").map((l) => l.ref)),
  );
  it.each([...countedInPieces])("%s is counted in pieces, so it has a plural in both languages", (id) => {
    const plural = ingredientById.get(id)?.plural;
    expect(plural?.he, `${id} plural he`).toBeTruthy();
    expect(plural?.en, `${id} plural en`).toBeTruthy();
  });
  it("only ingredients counted in pieces carry a plural", () => {
    const extra = ingredients.filter((i) => i.plural && !countedInPieces.has(i.id)).map((i) => i.id);
    expect(extra).toEqual([]);
  });
});
