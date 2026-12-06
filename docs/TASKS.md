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
| T03 | Split into `backend/` and `frontend/`, CODEOWNERS | B | #5 |
| B03 | Web adapters in `backend/adapters/web`: `Storage` (localStorage), `ScreenAwake` (Wake Lock API), `Notifier` (no-op) | B | #9 |
| B01 | Meal suggestion logic: `suggestMeal(repo, cards, seenIds)` in `backend/core` | B | #8 |
| F08 | Design language and UI tokens: `frontend/ui-tokens` (`DESIGN.md`, colors light/dark, fonts, radius, spacing, card deck) | F | #7 |
| B07 | Backend items asked for by the frontend agent in PR #7: optional step `title`, `twemoji:` image convention, meal tags (`breakfast`/`lunch`/`dinner`), design decisions in SPEC | B | #11 |
| B02 | Content seed in `backend/content`: ingredients, tags, allergens, equipment, glossary, 21 recipes | B | #10 |

## Ready: frontend (shoham717)

Build against `@courty/core`: `createInMemoryRecipeRepository(sampleRecipes, sampleIngredients)`, `sampleCards`, `resolveText`, `startTimer`. Real content comes later without changing your code.

| ID | Task | Size | Notes |
|---|---|---|---|
| F01 | Expo app in `frontend/app` with react-native-web; choose navigation and i18n library (both are proposals in SPEC §3, agree with noam in the PR) | S | Add it to the pnpm workspace (`frontend/*` is already included) |
| F02 | `frontend/i18n`: he + en JSON, language by device with a saved preference, RTL via logical styles | M | CLAUDE.md rules 3 and 4; lint rule against hardcoded text and `left`/`right` |
| F03 | Meal suggestion tab: three cards (easy, fast, elaborate), button for three new ones | M | Use `suggestMeal` from `@courty/core` (B01, done); keep `seenIds` and pass it back on "three new ones" |
| F04 | Recipe screen: ingredients, step-by-step cooking mode, "what to put on the counter" opening card | M | Uses sample recipes |
| F05 | Timers in a step, with a fixed active-timers bar. Timers store `endsAt` | M | Persist with the `Storage` Port once B03 exists |
| F06 | Guest mode, structured so sign-in can be added later: all user data goes through a `UserRepository`-style interface, tabs such as "My favorites" read local data when the user is a guest | M | Interface PR first (see rule 4); guest favorites are local only |
| F07 | "How to import a recipe" screen (internal use): explains manual entry and URL import | S | Text only for now; wiring comes with B05 |

## Ready: backend (noam-lev)

| ID | Task | Size | Notes |
|---|---|---|---|
| B04 | `backend/tools/validate` and a CI step | M | Content checks already run in `backend/content` tests (B02); move them here and add a CI step |
| B05 | Importer, first for pasted text and URL: crawler that reads Schema.org Recipe, falls back to a language model; output is a draft in the template, reviewed by a person | L | Needs a model decision (open) |
| B06 | Unit and weight/volume conversion, amount formatting | M | Needed by recipe screens; unit tests required |

## Later

| ID | Task | Side | Notes |
|---|---|---|---|
| L01 | Recipe search | B+F | noam wants it, a bit later |
| L02 | Sign-up and sync (Supabase) | B+F | Keep the guest flow modular for it |
| L03 | Screen to import a recipe inside the app | F+B | After the importer exists |
| L04 | Real notifications, native adapters | B | v2 |
| L05 | PWA and deploy | F | After the first screens |
