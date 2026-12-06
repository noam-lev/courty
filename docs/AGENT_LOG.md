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

## 2026-12-06 · Design language and UI tokens · [PR #7](https://github.com/noam-lev/courty/pull/7)
- **By:** Shoham717 (Claude Code)
- **What:** courty's design language, chosen by shoham: palette "cinnamon and sage" in light and dark, Secular One headings with Varela Round body, very rounded shapes, Twemoji illustrations, home screen by time of day with swipeable cards, cooking mode as step cards. Cards are stacked decks that flip right to left.
- **Added/changed:** `frontend/ui-tokens/` (new `@courty/ui-tokens` package: `src/index.ts`, `DESIGN.md`), `pnpm-lock.yaml`.
- **Notes for the other side:** Please mark the design direction and the illustration source as decided in SPEC.md §13/§14 (shared file, so not edited here). Checked against `@courty/core` on `dev` (PRs #8, #9); the mapping is in `frontend/ui-tokens/DESIGN.md`. Two gaps for you to decide: the cooking design shows a short **title per step** and **several instructions per step on separate lines**, but `Step` has one `text` field and no title. Until then the app will split `step.text` on line breaks. Also proposed: a convention for `recipe.image` (e.g. `twemoji:1f373`) and meal tags `breakfast`/`lunch`/`dinner` in content so the home screen can follow the time of day via `card.query.requireTags`. Added F08 to `docs/TASKS.md` as done in this PR. Twemoji is CC BY 4.0 and needs a visible credit in the app. `mealForHour()` decides breakfast/lunch/dinner from the device clock; recipe content may later want a meal tag so suggestions can match.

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
