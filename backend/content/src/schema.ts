import { z } from "zod";
import { LocalizedTextSchema } from "@courty/core";

// Schemas for the dictionaries that live only in backend/content. Recipes and ingredients use the core schemas.

const IdSchema = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "kebab-case id");

export const TagSchema = z.object({
  id: IdSchema,
  kind: z.enum(["diet", "kosher", "meat-dairy", "nutrition", "style", "meal"]),
  /** True when the tag is computed from the ingredients (SPEC.md 6.1); false when it is set by hand. */
  derived: z.boolean(),
  names: LocalizedTextSchema,
});
export type Tag = z.infer<typeof TagSchema>;

export const AllergenSchema = z.object({ id: IdSchema, names: LocalizedTextSchema });
export type Allergen = z.infer<typeof AllergenSchema>;

export const EquipmentSchema = z.object({ id: IdSchema, names: LocalizedTextSchema });
export type Equipment = z.infer<typeof EquipmentSchema>;

export const GlossaryTermSchema = z.object({
  id: IdSchema,
  term: LocalizedTextSchema,
  definition: LocalizedTextSchema,
});
export type GlossaryTerm = z.infer<typeof GlossaryTermSchema>;
