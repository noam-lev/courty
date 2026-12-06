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

## Recipe images (swap without code)

`image` in a recipe is an opaque reference. The app resolves it in one place and shows a placeholder if it is missing or fails to load (SPEC.md 6.1). Allowed forms, checked by the tests:

| Form | Example | Notes |
|---|---|---|
| Twemoji | `twemoji:1f373` | Current illustrations (CC BY 4.0, credit on the About screen) |
| URL | `https://cdn.example.com/shakshuka.webp` | Any image host; nothing to copy |
| Asset file | `/recipes/shakshuka.webp` | The file lives in `assets/recipes/`; the build copies it into the web app |

To swap one recipe's image: change `image:` in its YAML (and drop the file in `assets/recipes/` for the asset form). To replace the whole set: change the `image:` of each recipe. If the new images need a credit, change `about.credit` in `frontend/i18n` (a text file, no code). `pnpm test` fails if a reference is malformed or its file is missing.
