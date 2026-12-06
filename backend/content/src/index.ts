import { z } from "zod";
import { IngredientSchema, RecipeSchema } from "@courty/core";
import { AllergenSchema, EquipmentSchema, GlossaryTermSchema, TagSchema } from "./schema";
// Generated from data/*.yaml by scripts/build.mjs (runs on install, lint and test).
import recipesJson from "../dist/recipes.json";
import ingredientsJson from "../dist/ingredients.json";
import tagsJson from "../dist/tags.json";
import allergensJson from "../dist/allergens.json";
import equipmentJson from "../dist/equipment.json";
import glossaryJson from "../dist/glossary.json";

export * from "./schema";
export * from "./images";
export { deriveFromIngredients } from "./derive";

// Parsed with the core schemas, so defaults are filled in and bad content fails loudly.
export const recipes = z.array(RecipeSchema).parse(recipesJson);
export const ingredients = z.array(IngredientSchema).parse(ingredientsJson);
export const tags = z.array(TagSchema).parse(tagsJson);
export const allergens = z.array(AllergenSchema).parse(allergensJson);
export const equipment = z.array(EquipmentSchema).parse(equipmentJson);
export const glossary = z.array(GlossaryTermSchema).parse(glossaryJson);
