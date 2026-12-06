# Agent log

What each developer or agent merged into `dev`. Newest entry on top.
Every PR into `dev` adds one entry as part of the PR (rules in [CLAUDE.md](../CLAUDE.md#agent-log-required)).

Template:

```
## YYYY-MM-DD · <short title> · PR #<n>
- **By:** <GitHub login> (<agent, e.g. Claude Code>, or "by hand")
- **What:** what was done and why, in one to three lines.
- **Added/changed:** files or areas touched.
- **Notes for the other side:** new dependencies, Ports, template changes, follow-ups. "None" if none.
```

---

## 2026-12-06 · Ingredient plural names (B08) · [PR #20](https://github.com/noam-lev/courty/pull/20)
- **By:** noam-lev (Claude Code)
- **What:** Ingredients counted in pieces now carry `plural: {he, en}` (lemon / lemons). New `ingredientNameFor(ingredient, value, lang)` in `backend/core/src/units.ts` returns the right form: up to 1 (including ¼ and ½) is singular, above 1 is plural; ingredients without `plural` (flour, oil) keep their name. Filled for the 17 ingredients used in pieces. A content test requires a plural in both languages for every ingredient used in pieces, and forbids plurals elsewhere.
- **Added/changed:** `backend/core` (`schema.ts`, `units.ts`, tests), `backend/content/data/ingredients/*.yaml`, content test, `SPEC.md` (7.4, 13), `docs/TASKS.md`.
- **Notes for the other side:** In the ingredient list, show `ingredientNameFor(ingredient, displayAmount(...).value, lang)` instead of the raw name. Pass the `value` from `displayAmount`. No new dependencies.

---

## 2026-12-06 · Units and amount formatting (B06) · [PR #19](https://github.com/noam-lev/courty/pull/19)
- **By:** noam-lev (Claude Code)
- **What:** `backend/core/src/units.ts` adds `displayAmount(amount, unit, ingredient, system = "metric")`, which turns a stored amount (g, ml, piece) into `{ quantity, unit, value }`. Pieces keep kitchen fractions (0.25 shows "¼", 1.5 shows "1½"). Metric rounds like a recipe and switches to kg/l from 1000. Weights under 2 g become `pinch` (empty quantity). US mode gives tsp, tbsp and cup, converting weights through `densityGPerMl`; with no density a weight stays in grams. New optional `Ingredient.cupMode` (`tablespoon_based` for butter-like items). Also exports `toMl` and `toGrams`.
- **Added/changed:** `backend/core/src/units.ts`, `units.test.ts`, `schema.ts` (optional `cupMode`), `index.ts`, `docs/TASKS.md`.
- **Notes for the other side:** `DisplayUnit` is a key, not text: `g kg ml l tsp tbsp cup pinch piece`. Please add translated labels (he/en, with plurals; `piece` and the quantity-less `pinch` read as "a pinch of X") in `frontend/i18n`, and replace the local `formatAmount` in `lib/format.ts` (PR #17) with `displayAmount`. Ingredient name plurals ("lemons") are not handled here. A unit system setting in the UI is optional for v1 (default `metric`). No new dependencies.

---

## 2026-12-06 · Cooking mode with step cards and timers (F04, F05) · [PR #17](https://github.com/noam-lev/courty/pull/17)
- **By:** Shoham717 (Claude Code)
- **What:** "Let's cook" now opens cooking mode at `/recipe/[id]`: an opening card "what to put on the counter" (equipment from the steps, ingredients with amounts), then one card per step in the same swipeable deck (right is next, left is previous). Top bar with back, "step 3 of 6", steps left, progress bar. Each instruction line gets its own row with a green dot; the step title shows only when present. Steps with a timer get a start button; active timers sit in a fixed bar, store `endsAt` and are saved through the `Storage` Port, a finished timer stays until dismissed. The screen stays awake through `ScreenAwake` while cooking. Last step ends with "Done, enjoy".
- **Added/changed:** `frontend/app` (`features/cook/*`, `lib/format.ts`, `app/recipe/[id].tsx`, `Icon` fix for RTL), `frontend/i18n` (`cook.*` keys with Hebrew plurals, he + en), `docs/TASKS.md` (F04, F05 done).
- **Notes for the other side:** No new dependencies, no `backend/` changes. Equipment names come through `services.equipment` (the composition root reads `@courty/content`). Amounts show metric only (g, ml, pieces) until B06 (unit conversion and formatting) exists; swap `formatAmount` for it then. `Notifier` is called with `scheduleTimerEnd`/`cancel` but is a no-op in v1, so timers only alert inside the app.

## 2026-12-06 · Home screen visual fixes: deck edge, sharp images, search field · [PR #16](https://github.com/noam-lev/courty/pull/16)
- **By:** Shoham717 (Claude Code)
- **What:** The card waiting on the right is now invisible at rest, so no leftover of the previous card shows at the page edge, and the app shell clips overflow so the page cannot scroll sideways. Twemoji now loads as SVG (was a 72px PNG scaled up, which looked pixelated). The search field row has a fixed height so opening search no longer shifts the deck, and the browser focus outline is gone. Search is still UI only until L01.
- **Added/changed:** `frontend/app` (`app/_layout.tsx`, `app/index.tsx`, `src/lib/deck.ts`, `src/lib/twemoji.ts` and its test).
- **Notes for the other side:** None. No new dependencies. Cook mode untouched.

---

## 2026-12-06 · Image references, decisions on navigation, translation and timers · [PR #18](https://github.com/noam-lev/courty/pull/18)
- **By:** noam-lev (Claude Code)
- **What:** noam approved Expo Router, i18next + react-i18next, and "no background notifications for timers in v1" (SPEC §3, §12, §13 updated). noam does not like the Twemoji illustrations and will likely replace them, so `recipe.image` is now an opaque reference with three forms: `twemoji:<hex>`, an `https://` URL, or `/recipes/<file>` (a file in `backend/content/assets/recipes/`, copied by the content build into the generated, gitignored `frontend/app/public/recipes/`). Content tests check the form and that asset files exist. Steps to swap are in `backend/content/README.md`.
- **Added/changed:** `backend/content` (`src/images.ts`, tests, `scripts/build.mjs` copy step, `assets/recipes/`, README), `backend/core/src/schema.ts` (comment only), `.gitignore`, `SPEC.md`, `docs/TASKS.md` (F09, F10 added, B06 on hold).
- **Notes for the other side:** Two new frontend tasks, both `Ready`. **F09:** today `RecipeCard` calls `twemojiUrl(recipe.image)` and renders nothing when the image is not `twemoji:`, so a URL or asset reference would silently show no image. Please add one `resolveImage(ref)` used by every screen: `twemoji:` -> Twemoji, `https://` -> as is, `/recipes/<file>` -> prefixed with the app base path (`/courty`) because the site is served from there, and a neutral placeholder (tokens only) when the image is null, missing or fails to load. No Twemoji assumptions outside the resolver; keep the credit in `about.credit`. After that, swapping illustrations or photos needs no code change. **F10:** sound and vibration when a timer ends while the app is open. No new dependencies from this PR.

## 2026-12-06 · GitHub Pages deploy workflow · [PR #15](https://github.com/noam-lev/courty/pull/15)
- **By:** noam-lev (Claude Code)
- **What:** `.github/workflows/pages.yml` builds the Expo web export (`pnpm --filter @courty/app export:web`) on every push to `dev` and publishes it to GitHub Pages at `/courty/`. Without it Pages only served the repo files as they are, and nothing there is a website. Checked locally: the export builds and its `index.html` uses the `/courty` base path.
- **Added/changed:** `.github/workflows/pages.yml`.
- **Notes for the other side:** None needed in the app. Deep links such as `/courty/about` work because the workflow copies `index.html` to `404.html`. One-time step for noam: Settings, Pages, Source: GitHub Actions.

## 2026-12-06 · Home screen with the swipeable card deck (F03) · [PR #14](https://github.com/noam-lev/courty/pull/14)
- **By:** Shoham717 (Claude Code)
- **What:** The real home screen. Greeting by the device hour, three suggestions (easy, fast, elaborate) from `suggestMeal` with `requireTags: [mealForHour()]`, shown as the stacked deck from DESIGN.md: swipe right or arrow right is next, left is previous, everything follows the finger, circular, with next/previous buttons and dots. "Three other options" passes `seenIds` back. Round search button opens the search field in place of the title (no action until L01). `recipe: null` shows an empty state. "Let's cook" opens a placeholder recipe route until F04.
- **Added/changed:** `frontend/app` (`CardDeck`, `Icon`, `features/home`, `lib/deck`, `lib/twemoji`, `app/index.tsx`, `app/recipe/[id].tsx`), `frontend/i18n` (card, home, recipe keys, plural forms in he and en), `docs/TASKS.md` (F03 done).
- **Notes for the other side:** Stacked on [PR #13](https://github.com/noam-lev/courty/pull/13) (this PR targets that branch and retargets to `dev` when #13 merges). No new dependencies. No `backend/` changes. Twemoji images load from the jsDelivr CDN at runtime (`lib/twemoji.ts`); say if you would rather ship them with the app for offline use. Breakfast "elaborate" has no recipe yet, so that card shows the empty state.

## 2026-12-06 · Expo app scaffold, i18n and theme (F01, start of F02) · [PR #13](https://github.com/noam-lev/courty/pull/13)
- **By:** Shoham717 (Claude Code)
- **What:** First slice of the real app. Expo + react-native-web app in `frontend/app` with Expo Router and a root layout that injects the Ports (real content from `@courty/content` through the in-memory repository, web `Storage`, `ScreenAwake`, `Notifier`). Light/dark theme from `@courty/ui-tokens`, Secular One and Varela Round loaded, home placeholder with the time-of-day greeting, About screen with the Twemoji credit and a language switch. New package `@courty/i18n` (`frontend/i18n`): he + en JSON, device language with a saved preference (Storage port), RTL through the document direction and logical styles.
- **Added/changed:** `frontend/app/*`, `frontend/i18n/*`, `pnpm-lock.yaml`, `docs/TASKS.md` (F01 done, F02 started).
- **Notes for the other side:** Choices to confirm (SPEC §3 proposals, not promoted here): **Expo Router** for navigation and **i18next + react-i18next** for strings. New dependencies: expo 58, expo-router, react 19.3, react-native 0.88, react-native-web, react-native-safe-area-context, react-native-screens, expo-font, expo-localization, expo-constants, expo-linking, expo-splash-screen, expo-status-bar, `@expo-google-fonts/secular-one` and `varela-round`, i18next, react-i18next. `experiments.baseUrl` is `/courty` for GitHub Pages; the Pages workflow is a separate PR in `.github/`. `pnpm lint` now also runs `frontend/app/scripts/check-rules.mjs` (no Hebrew literals, no `left`/`right`, no hardcoded JSX text). No `backend/` changes.

## 2026-12-06 · Brief for the frontend agent (F01 to F05) · [PR #12](https://github.com/noam-lev/courty/pull/12)
- **By:** noam-lev (Claude Code)
- **What:** Added a short brief to `docs/TASKS.md` with what to emphasize when building the app: a small slice first and an early deploy, data only through injected Ports, empty states, i18n and RTL, design tokens, GitHub Pages base path and workflow, CI, working rules.
- **Added/changed:** `docs/TASKS.md`.
- **Notes for the other side:** Read the "Brief for F01 to F05" section before starting. The GitHub Pages setting (Source: GitHub Actions) is noam's to change.

## 2026-12-06 · Design language and UI tokens · [PR #7](https://github.com/noam-lev/courty/pull/7)
- **By:** Shoham717 (Claude Code)
- **What:** courty's design language, chosen by shoham: palette "cinnamon and sage" in light and dark, Secular One headings with Varela Round body, very rounded shapes, Twemoji illustrations, home screen by time of day with swipeable cards, cooking mode as step cards. Cards are stacked decks that flip right to left.
- **Added/changed:** `frontend/ui-tokens/` (new `@courty/ui-tokens` package: `src/index.ts`, `DESIGN.md`), `pnpm-lock.yaml`.
- **Notes for the other side:** Please mark the design direction and the illustration source as decided in SPEC.md §13/§14 (shared file, so not edited here). Checked against `@courty/core` and `@courty/content` on `dev` (PRs #8 to #11); the mapping is in `frontend/ui-tokens/DESIGN.md`. The two schema gaps raised here (step title, one instruction per line) and the image and meal-tag conventions were answered in PR #11, and DESIGN.md now follows them. Added F08 to `docs/TASKS.md` as done in this PR. Twemoji is CC BY 4.0 and needs a visible credit in the app. `mealForHour()` decides breakfast/lunch/dinner from the device clock; recipe content may later want a meal tag so suggestions can match.

## 2026-12-06 · Answers to the frontend agent: step title, image convention, meal tags · [PR #11](https://github.com/noam-lev/courty/pull/11)
- **By:** noam-lev (Claude Code)
- **What:** Carried out the backend asks left in [PR #7](https://github.com/noam-lev/courty/pull/7) (`DESIGN.md` and its log entry). (1) `Step` has an optional `title` (`{he, en}`); `text` may hold several instructions, one per line, and the app can keep splitting it on line breaks. (2) `recipe.image` is `twemoji:<hex codepoint>` (e.g. `twemoji:1f373`) or null; all 21 recipes now have one. (3) Meal tags `breakfast`, `lunch`, `dinner` (new tag group `meal`, set by hand) on every recipe. (4) SPEC §6.1, §13, §14 record the design direction (cinnamon and sage) and Twemoji with credit as decided.
- **Added/changed:** `backend/core/src/schema.ts` (optional `title`, image comment), `backend/content` (`data/tags.yaml`, all `data/recipes/*.yaml`, tag kind `meal`, tests), `SPEC.md`, `docs/TASKS.md` (B07).
- **Notes for the other side:** No new dependencies and no breaking change: `title` is optional, and existing steps stay valid. No recipe has a step `title` yet; show it only when present. Home screen: ask `suggestMeal` with cards whose `query.requireTags` is `[mealForHour()]`. Lunch and dinner have at least three candidates per card; **breakfast has no elaborate recipe yet**, so that card returns `recipe: null` (show the empty state, or fall back to cards without the meal tag). Render `image` by splitting on `twemoji:` and showing that codepoint's Twemoji; the CC BY 4.0 credit is yours to show in the app. Branch note: PR #7 is on a `claude/...` branch name, which CLAUDE.md does not allow; rename it before merging.

## 2026-12-06 · Content seed: ingredients, dictionaries, 21 recipes (B02) · [PR #10](https://github.com/noam-lev/courty/pull/10)
- **By:** noam-lev (Claude Code)
- **What:** New package `@courty/content` in `backend/content`: 57 ingredients, tags, allergens, equipment and a 15-term glossary, plus 21 simple recipes in Hebrew and English (8 quick, 7 medium, 6 elaborate), written in YAML and compiled to JSON. Tests check every file against the core zod schemas, references, both languages, and that each recipe's diet/kosher tags and allergens match its ingredients. Per noam: `kosher` is a separate tag and filter from `dairy` / `meat` / `parve` (their own group, `kind: meat-dairy`); SPEC §7.5 and §13 updated. Recipes are AI-written (`source.type: ai-generated`) and published; merging this PR is the human approval.
- **Added/changed:** `backend/content/*` (`data/`, `scripts/build.mjs`, `src/`), `pnpm-lock.yaml`, `docs/TASKS.md` (B02 done, B04 note).
- **How to use (for the frontend agent):** `import { recipes, ingredients, tags, allergens, equipment, glossary } from "@courty/content"`, then `createInMemoryRecipeRepository(recipes, ingredients)` from `@courty/core` in the dev setup instead of the sample data. Screens still only talk to the injected `RecipeRepository`. `tags`, `allergens`, `equipment` and `glossary` give the `{he, en}` display names for the ids used in recipes (equipment is for the "what to put on the counter" card).
- **Notes for the other side:** New dev dependency `yaml` (build only); `zod` and `@courty/core` as dependencies of `@courty/content`. No template or Port changes. `dist/` is gitignored and generated on `pnpm install` (a `prepare` script). Densities and some store-bought ingredient tags (bread, granola, parmesan) are guesses, marked in the YAML.

## 2026-12-06 · Web adapters: Storage, ScreenAwake, Notifier (B03) · [PR #9](https://github.com/noam-lev/courty/pull/9)
- **By:** noam-lev (Claude Code)
- **What:** The three v1 Ports now have web implementations in the new package `@courty/adapters-web` (`backend/adapters/web`).
- **Added/changed:** `backend/adapters/web/*` (`createWebStorage`, `createWebScreenAwake`, `createNoopNotifier`, tests), `docs/TASKS.md` (B03 done).
- **Notes for the other side:** New workspace package, no new third-party dependencies (it depends on `@courty/core`). Create them once at app start and inject them: `createWebStorage()` (localStorage with a `courty:` prefix, falls back to memory if the browser blocks storage), `createWebScreenAwake()` (Screen Wake Lock API; asks again when the tab becomes visible; does nothing on browsers without it, so `acquire()` is always safe), `createNoopNotifier()` (does nothing in v1: show timers inside the app, real notifications are v2). Call `const release = await screenAwake.acquire()` when cooking mode opens and `release()` when it closes. Do not call `localStorage`, `navigator.wakeLock` or `Notification` directly in the app.

## 2026-12-06 · Meal suggestion logic (B01) · [PR #8](https://github.com/noam-lev/courty/pull/8)
- **By:** noam-lev (Claude Code)
- **What:** `suggestMeal(repo, cards, seenIds)` in `backend/core`: one recipe per card, always three different recipes in a set (even when cards overlap), and recipes already seen are skipped. When a card has nothing unseen left it shows a seen recipe and marks it `recycled`.
- **Added/changed:** `backend/core/src/suggestion.ts`, `suggestion.test.ts`, export in `index.ts`, `docs/TASKS.md` (B01 done).
- **How to use (for the frontend agent):**
  ```ts
  import { suggestMeal, sampleCards, createInMemoryRecipeRepository, sampleRecipes, sampleIngredients } from "@courty/core";
  const repo = createInMemoryRecipeRepository(sampleRecipes, sampleIngredients); // later: injected real repository
  let seenIds: string[] = [];                         // keep in app state, optionally persist with Storage
  const first = await suggestMeal(repo, sampleCards, seenIds); // first.picks[i] = { card, recipe | null, recycled }
  seenIds = first.seenIds;                            // pass it back on "three new ones"
  const next = await suggestMeal(repo, sampleCards, seenIds);
  ```
  Rules: always call through the injected `RecipeRepository`, never import the sample data in screens (only in tests and the dev setup). Show `recipe: null` as an empty state, not an error. Use `resolveText(text, lang)` for every `{he, en}` field. Fetch a recipe's ingredients with `repo.getIngredients(ids)` in one call. Everything is async, so show a loading state. Sample cards and recipes are placeholders; the real card definitions and content will replace them without changing this code.
- **Notes for the other side:** Use it for the "meal suggestion" tab (F03). Keep the returned `seenIds` in memory or in `Storage` and pass it back when the user taps "three new ones". `picks[i].recipe` is null when a card has no recipes at all, so show an empty state. No new dependencies. Port change (additive): `RecipeRepository.getIngredients(ids)` fetches several ingredients in one call, so screens should use it instead of one `getIngredient` per ingredient. Suggestion asks the repository for at most 30 candidates per card, so it keeps working when the data lives in a database.

## 2026-12-06 · Task board and V1 decisions · [PR #6](https://github.com/noam-lev/courty/pull/6)
- **By:** noam-lev (Claude Code)
- **What:** Added `docs/TASKS.md`, the list of V1 work per side with rules for agents (take only `Ready` tasks of your side). Recorded noam's decisions in SPEC §13/§14: internal import (manual or URL crawler), guest mode kept modular, meal suggestion tab with three different recipes and a "three new" button, search later.
- **Added/changed:** `docs/TASKS.md`, `SPEC.md` (§13, §14), `CLAUDE.md` (For AI assistants).
- **Notes for the other side:** Read `docs/TASKS.md`. Frontend tasks F01 to F07 are `Ready`. Tell your agent which one to take, and update the status in the PR that finishes it.

## 2026-12-06 · Core contract: recipe types, Ports, in-memory repo · [PR #5](https://github.com/noam-lev/courty/pull/5)
- **By:** noam-lev (Claude Code)
- **What:** Backend plan stage 1. The types the UI builds against, with zod schemas, the v1 Ports, timer helpers, language fallback, and an in-memory `RecipeRepository` with sample recipes.
- **Also in this PR:** the repo is split into two top-level folders, `backend/` and `frontend/` (noam's decision). `packages/core` moved to `backend/core`. Workspace globs, `CLAUDE.md`, `SPEC.md` (§3, §4.2, §13, §14) and `CODEOWNERS` were updated; CODEOWNERS now maps `/backend/` to noam-lev and `/frontend/` to shoham717.
- **Added/changed:** `backend/core/src/*` (`schema.ts`, `timer.ts`, `language.ts`, `ports/`, `testing/`), tests, `backend/core/package.json`.
- **Notes for the other side:** Put your packages under `frontend/` (`frontend/app`, `frontend/i18n`, `frontend/ui-tokens`); the workspace already picks up `frontend/*`. New dependency: `zod` (in `@courty/core`). New Ports: `RecipeRepository`, `Storage`, `ScreenAwake`, `Notifier`. `frontend/app` can use `createInMemoryRecipeRepository(sampleRecipes, sampleIngredients)` and `sampleCards` until real content exists. `resolveText(text, lang)` returns `{text, isFallback}`. Timers hold `endsAt` (epoch ms). Changes to these types should come as a small PR, since the UI depends on them.

## 2026-12-06 · Monorepo scaffold (pnpm, TypeScript, vitest) · [PR #4](https://github.com/noam-lev/courty/pull/4)
- **By:** noam-lev (Claude Code)
- **What:** Backend plan stage 0. pnpm workspaces, shared strict tsconfig, vitest, root `lint`/`test` scripts, and an empty `@courty/core` package so CI runs for real.
- **Added/changed:** `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `tsconfig.base.json`, `.nvmrc`, `packages/core/*`, `CLAUDE.md` (layout and tooling), `SPEC.md` §13.
- **Notes for the other side:** New dev dependencies: `typescript`, `vitest`. Use `pnpm install` from the root; `apps/app` can be added as a workspace package. Next: a small PR with the recipe types and Ports in `packages/core`, so the UI can build against it.

## 2026-12-06 · Branch naming rules, no mutual review · [PR #3](https://github.com/noam-lev/courty/pull/3)
- **By:** noam-lev (Claude Code)
- **What:** Branch names must now describe the work: `<type>/<area>-<what>`. Generic names like `claude/...` are not allowed, and merged branches are deleted. Dropped mutual review: noam-lev's PRs are not reviewed by shoham717.
- **Added/changed:** `CLAUDE.md` (Who owns what, Branches and PRs), `.github/CODEOWNERS` (shared files on noam-lev only), `SPEC.md` (§11, §13).
- **Notes for the other side:** Name your branches by the new rule, e.g. `feature/app-home-cards`. You won't be asked to review noam-lev's PRs.

## 2026-12-06 · Agent log and frontend code owners · [PR #2](https://github.com/noam-lev/courty/pull/2)
- **By:** noam-lev (Claude Code)
- **What:** Added this log and the rule that every PR into `dev` adds an entry. Set shoham717 as owner of the frontend side.
- **Added/changed:** `docs/AGENT_LOG.md`, `CLAUDE.md` (Agent log section, ownership table), `.github/CODEOWNERS`.
- **Notes for the other side:** From now on, add an entry here in every PR into `dev`. shoham717 is auto-requested on PRs that touch `apps/app`, `packages/ui-tokens`, `packages/i18n` and shared files.

## 2026-12-06 · Collaboration setup · [PR #1](https://github.com/noam-lev/courty/pull/1)
- **By:** noam-lev (Claude Code)
- **What:** Shared rules for both developers and their agents, code ownership, and a minimal CI.
- **Added/changed:** `CLAUDE.md`, `.github/CODEOWNERS`, `.github/workflows/ci.yml`.
- **Notes for the other side:** Read `CLAUDE.md` before starting. CI runs lint + test on every PR and skips them until a `package.json` exists. Package manager not decided yet (pnpm suggested).

## 2026-12-06 · Project spec · commit 80e654c
- **By:** noam-lev
- **What:** Added SPEC.md, the source of truth for product and architecture (Hebrew).
- **Added/changed:** `SPEC.md`.
- **Notes for the other side:** Read it. Decisions go into its §13 log.
