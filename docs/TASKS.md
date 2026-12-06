# Task board

The list of work for V1, for both developers and their AI agents. Source of truth for scope is [SPEC.md](../SPEC.md); this file says **what to do next and who does it**.

## Rules for agents

1. Take **only** tasks marked `Ready` that belong to **your side** (`B` = backend/noam-lev, `F` = frontend/shoham717). If there is no such task, ask your developer; do not pick work yourself.
2. A task is yours only when your developer says so in this session or its status line names you. Don't start `Later` or `Blocked` tasks.
3. In the PR that does the work, change the task's status here (`Ready` -> `Done`, with the PR number) and add the usual entry to [AGENT_LOG.md](AGENT_LOG.md).
4. A task that needs a change on the other side (a new type or Port) becomes a small interface PR first. Add it here as a new `B` or `F` task and mark yours `Blocked by <id>`.
5. New ideas go to your developer, who adds them here. Don't add tasks to the other side's list on your own.

Sizes are guesses: S = days, M = about a week, L = two weeks or more.

## Done

| ID | Task | Side | PR |
|---|---|---|---|
| T01 | pnpm + TypeScript + vitest scaffold, CI | B | #4 |
| T02 | Recipe/ingredient/card types (zod), Ports, timer helpers, language fallback, in-memory repository with sample data | B | #5 |
| B06 | Units and amount formatting: `displayAmount(amount, unit, ingredient, system)` in `backend/core` (fractions, kg/l, pinch, US cups/spoons via density) | B | #19 |
| B08 | Ingredient plural names: `plural` in the ingredient record, `ingredientNameFor(ingredient, value, lang)` in core, CI check | B | this PR |
| T03 | Split into `backend/` and `frontend/`, CODEOWNERS | B | #5 |
| B03 | Web adapters in `backend/adapters/web`: `Storage` (localStorage), `ScreenAwake` (Wake Lock API), `Notifier` (no-op) | B | #9 |
| B01 | Meal suggestion logic: `suggestMeal(repo, cards, seenIds)` in `backend/core` | B | #8 |
| F08 | Design language and UI tokens: `frontend/ui-tokens` (`DESIGN.md`, colors light/dark, fonts, radius, spacing, card deck) | F | #7 |
| B07 | Backend items asked for by the frontend agent in PR #7: optional step `title`, `twemoji:` image convention, meal tags (`breakfast`/`lunch`/`dinner`), design decisions in SPEC | B | #11 |
| F01 | Expo app in `frontend/app` (react-native-web, Expo Router), light/dark theme from tokens, fonts, home placeholder with greeting by time of day, About screen with Twemoji credit, Pages base path `/courty` | F | #13 |
| F03 | Home screen: stacked swipeable deck of three suggestions for the meal of the hour, "three new ones" with `seenIds`, search button (UI only until L01), light/dark. Includes a placeholder `/recipe/[id]` route until F04 | F | #14 |
| F04 | Cooking mode: "what to put on the counter" opening card, one card per step (optional title, one line per instruction), progress and steps left, back button, screen kept awake | F | #17 |
| F05 | Step timers with a fixed active-timers bar, saved through `Storage` (`endsAt`) | F | #17 |
| B02 | Content seed in `backend/content`: ingredients, tags, allergens, equipment, glossary, 21 recipes | B | #10 |

## Ready: frontend (shoham717)

Build against `@courty/core`: `createInMemoryRecipeRepository(sampleRecipes, sampleIngredients)`, `sampleCards`, `resolveText`, `startTimer`. Real content comes later without changing your code.

| ID | Task | Size | Notes |
|---|---|---|---|
| F02 | `frontend/i18n`: he + en JSON, language by device with a saved preference, RTL via logical styles | M | CLAUDE.md rules 3 and 4; lint rule against hardcoded text and `left`/`right`. **Started in #13** (package, language switch on About, `check-rules` lint); strings grow with each screen |
| F06 | Guest mode, structured so sign-in can be added later: all user data goes through a `UserRepository`-style interface, tabs such as "My favorites" read local data when the user is a guest | M | Interface PR first (see rule 4); guest favorites are local only |
| F07 | "How to import a recipe" screen (internal use): explains manual entry and URL import | S | Text only for now; wiring comes with B05 |
| F09 | One image resolver `resolveImage(ref)` for `recipe.image` (forms in `backend/content/README.md`: `twemoji:`, `https://`, `/recipes/<file>`), used by every screen; add the app base path to `/recipes/...`; a neutral placeholder (tokens only) when the image is null, missing or fails to load. No Twemoji assumptions outside the resolver. The credit text stays in `about.credit` (i18n) | S | Makes swapping illustrations or photos a data-only change. Replaces `lib/twemoji.ts` usage in `RecipeCard` |
| F10 | Timer end alert while the app is open: sound and vibration (when supported), no background notifications in v1 | S | Decided 2026-12-06. `Notifier` stays a no-op in v1 |

### Brief for F01 to F05 (from noam, 2026-12-06)

Read `CLAUDE.md`, this file, the newest `AGENT_LOG.md` entries and `frontend/ui-tokens/DESIGN.md` first. Goal: a live web app, built as small slices.

1. **Small slice first, then deploy.** Expo app with react-native-web in `frontend/app`, then the home screen (three suggestions and "three new ones") and a recipe screen. Deploy early so there is a live URL. One topic per PR.
2. **Data only through injected Ports.** Use `createInMemoryRecipeRepository(recipes, ingredients)` with the real content from `@courty/content`, and `suggestMeal` from `@courty/core`. Never import sample data into screens. Inject `createWebStorage`, `createWebScreenAwake`, `createNoopNotifier` from `@courty/adapters-web`; never call `localStorage`, `navigator.wakeLock` or `Notification` directly. Every call is async, so show a loading state.
3. **Empty and optional data.** `recipe: null` (for example no elaborate breakfast yet) is an empty state, not an error. `step.title` is optional: show it only when present. Each line of `step.text` is a separate instruction.
4. **Language.** No hardcoded text: everything through `frontend/i18n` in he and en, RTL with `start`/`end` (never `left`/`right`). Check every screen in both languages. Navigation and i18n libraries are still proposals (SPEC §3): choose one and agree with noam in the PR.
5. **Design.** Every color, font, radius and spacing from `@courty/ui-tokens`. Load Secular One and Varela Round. Add an "About" screen with the Twemoji credit (CC BY 4.0, required).
6. **GitHub Pages.** The site is served from `/courty/`, so set the base path (`experiments.baseUrl` in Expo) and add a GitHub Actions workflow that runs `expo export --platform web` and uploads to Pages. noam must set Settings, Pages, Source: GitHub Actions. `.github/` is noam's area: open that workflow as a separate PR and tell him.
7. **CI.** Add `lint` and `test` scripts to the app; `pnpm lint` and `pnpm test` must pass for the whole workspace before every PR.
8. **Working rules.** Branch name `feature/app-<what>` (never `claude/...`), add an `AGENT_LOG.md` entry, update the task status here, and do not edit `backend/`. If the contract is missing something, open a small interface PR and tell noam.

## Ready: backend (noam-lev)

| ID | Task | Size | Notes |
|---|---|---|---|
| B04 | `backend/tools/validate` and a CI step | M | Content checks already run in `backend/content` tests (B02); move them here and add a CI step |
| B05 | Importer, first for pasted text and URL: crawler that reads Schema.org Recipe, falls back to a language model; output is a draft in the template, reviewed by a person | L | Needs a model decision (open) |

## Later

| ID | Task | Side | Notes |
|---|---|---|---|
| L01 | Recipe search | B+F | noam wants it, a bit later |
| L02 | Sign-up and sync (Supabase) | B+F | Keep the guest flow modular for it |
| L03 | Screen to import a recipe inside the app | F+B | After the importer exists |
| L04 | Real notifications, native adapters | B | v2 |
| L05 | PWA and deploy | F | After the first screens |
