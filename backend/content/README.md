# @courty/content

The recipe catalog and its dictionaries, written as YAML and compiled to JSON (`dist/`, gitignored).

```
data/
  recipes/<id>.yaml     one recipe per file, the file name is the id (template: SPEC.md 6.1)
  ingredients/*.yaml    ingredient records, grouped by category (SPEC.md 6.2)
  tags.yaml             recipe tags; `derived: true` tags are computed from ingredients
  allergens.yaml        allergens (guidance only, always shown with the disclaimer)
  equipment.yaml        kitchen tools referenced by steps
  glossary.yaml         cooking terms with a short explanation
```

- Keys are snake_case in YAML (`prep_min`, `duration_sec`), as in SPEC.md; the build turns them into the camelCase core types.
- `pnpm install`, `pnpm lint` and `pnpm test` run the build. Import the parsed data with `import { recipes, ingredients, tags, ... } from "@courty/content"`.
- The tests check every file against the core zod schemas, that every reference exists, that every text is in Hebrew and English, and that a recipe's diet/kosher tags and allergens are exactly what its ingredients give.

## Adding a recipe

1. Copy a file in `data/recipes/` to `<new-id>.yaml` and edit it. Amounts are in `g`, `ml` or `piece` only.
2. Every ingredient must exist in `data/ingredients/`; add it there first if needed.
3. Set `effort` by the SPEC 7.2 default (up to 15 min `quick`, up to 30 `medium`, more `elaborate`), or add the id to `EFFORT_OVERRIDES` in `src/content.test.ts` with a reason.
4. Run `pnpm test`. A recipe is published only after a person approves it (merging its PR).
