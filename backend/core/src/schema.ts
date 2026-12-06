import { z } from "zod";

// The recipe template is the contract (SPEC.md section 6). Types are inferred from these schemas.

export const LANGUAGES = ["he", "en"] as const;
export type Language = (typeof LANGUAGES)[number];

/** A text field in both languages. A missing language falls back to the other one and is flagged. */
export const LocalizedTextSchema = z
  .object({ he: z.string().min(1).optional(), en: z.string().min(1).optional() })
  .refine((t) => t.he !== undefined || t.en !== undefined, {
    message: "at least one language is required",
  });
export type LocalizedText = z.infer<typeof LocalizedTextSchema>;

/** Internal metric units only. Display converts (SPEC.md 7.4). */
export const UnitSchema = z.enum(["g", "ml", "piece"]);
export type Unit = z.infer<typeof UnitSchema>;

export const EffortSchema = z.enum(["quick", "medium", "elaborate"]);
export type Effort = z.infer<typeof EffortSchema>;

const IdSchema = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "kebab-case id");

/** Tag and allergen ids come from files in backend/content. */
export const TagIdSchema = IdSchema;
export const AllergenIdSchema = IdSchema;

export const IngredientSchema = z.object({
  id: IdSchema,
  names: LocalizedTextSchema,
  /** Plural form, only for ingredients counted in pieces (lemon, lemons). Others have none. Used when the amount is above 1. */
  plural: LocalizedTextSchema.optional(),
  category: z.string().min(1),
  densityGPerMl: z.number().positive().optional(),
  /** How the US system measures it: `tablespoon_based` (butter) uses spoons instead of cups. Default is cups. */
  cupMode: z.enum(["cup", "tablespoon_based"]).optional(),
  tags: z.array(TagIdSchema).default([]),
  allergens: z.array(AllergenIdSchema).default([]),
  substitutes: z
    .array(
      z.object({
        ref: IdSchema,
        ratio: z.number().positive(),
        note: LocalizedTextSchema.optional(),
        tagsAllowedFor: z.array(TagIdSchema).default([]),
      }),
    )
    .default([]),
});
export type Ingredient = z.infer<typeof IngredientSchema>;

export const RecipeIngredientSchema = z.object({
  ref: IdSchema,
  amount: z.number().positive(),
  unit: UnitSchema,
  note: LocalizedTextSchema.optional(),
  substitutes: z.array(IdSchema).default([]),
});
export type RecipeIngredient = z.infer<typeof RecipeIngredientSchema>;

export const StepSchema = z.object({
  id: z.number().int().positive(),
  /** Short heading for the step ("Fry the onion"). Optional; a step without it shows only its text. */
  title: LocalizedTextSchema.optional(),
  /** One or more instructions. Put each instruction on its own line (separated by a line break). */
  text: LocalizedTextSchema,
  timer: z.object({ durationSec: z.number().int().positive(), label: LocalizedTextSchema.optional() }).nullable().default(null),
  equipment: z.array(IdSchema).default([]),
});
export type Step = z.infer<typeof StepSchema>;

export const RecipeSchema = z.object({
  id: IdSchema,
  status: z.enum(["draft", "published"]),
  title: LocalizedTextSchema,
  source: z.object({
    type: z.enum(["manual", "url", "tiktok", "screenshot", "video", "ai-generated"]),
    url: z.string().url().nullable().default(null),
    credit: z.string().nullable().default(null),
  }),
  times: z.object({
    prepMin: z.number().int().nonnegative(),
    cookMin: z.number().int().nonnegative(),
    totalMin: z.number().int().nonnegative(),
  }),
  effort: EffortSchema,
  tags: z.array(TagIdSchema).default([]),
  allergens: z.array(AllergenIdSchema).default([]),
  servings: z.number().int().positive(),
  ingredients: z.array(RecipeIngredientSchema).min(1),
  steps: z.array(StepSchema).min(1),
  /** Illustration: an opaque reference (twemoji:<hex>, an https URL, or /recipes/<file>), or null. See backend/content/README.md. Screens never look inside it. */
  image: z.string().nullable().default(null),
});
export type Recipe = z.infer<typeof RecipeSchema>;

/** A discovery card on the home screen: a name plus a query (SPEC.md 7.1). */
export const CardQuerySchema = z.object({
  effort: z.array(EffortSchema).optional(),
  maxTotalMin: z.number().int().positive().optional(),
  requireTags: z.array(TagIdSchema).optional(),
});
export type CardQuery = z.infer<typeof CardQuerySchema>;

export const CardSchema = z.object({ id: IdSchema, title: LocalizedTextSchema, query: CardQuerySchema });
export type Card = z.infer<typeof CardSchema>;
