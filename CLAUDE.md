# CLAUDE.md: shared rules for courty

This file is read by both developers' AI assistants (and by the developers). Keep it short and keep it true.
The source of truth for product and architecture is [SPEC.md](SPEC.md) (Hebrew). If this file and SPEC.md disagree, SPEC.md wins, and fix this file in the same PR.

## What courty is

Courty (קורטי) is a recipe app for people who don't cook much or don't have time. The promise: "tell me what to do now, and only that". A feature that does not serve this promise is rejected.

- One codebase for web, iOS and Android: Expo + React Native + TypeScript, with react-native-web. Web + PWA ship first (v1), native stores later (v2).
- Bilingual from day one: Hebrew (RTL) and English.
- The AI assistant is Courtney (קורטני). In v1 it is an internal tool for importing and tagging recipes only.

Status labels used in SPEC.md: **[הוחלט]** decided, **[הצעה]** proposal, **[פתוח]** open. Do not treat a proposal as decided. Today Expo Router, i18next, Supabase and EAS are proposals.

## Repository layout (monorepo, per SPEC.md §4.2)

```
backend/                       Backend side (noam-lev). One pnpm workspace package per folder
  core/                        Recipe model, units, scaling, filters, validation. Pure TS. Also core/ports
  content/                     Recipes as files (YAML), illustrations, ingredient dictionary, tags, allergens
  adapters/<name>/             Platform implementations of ports (Supabase, notifications, ...)
  tools/importer/              Recipe import (paste, URL, screenshot, video) -> draft in the template
  tools/validate/              Validates every recipe in backend/content
frontend/                      Frontend side (shoham717)
  app/                         Expo app: web + iOS + Android (screens, components, features/*)
  i18n/                        UI strings in he + en (JSON, one key per string)
  ui-tokens/                   Colors, spacing, fonts
```

The repo is split into two top-level folders, `backend/` and `frontend/`, one per developer (decided 2026-12-06). Only `backend/core` exists so far; create the others as the work needs them. Shared config stays at the root (`package.json`, `pnpm-workspace.yaml`, `tsconfig.base.json`). **Package manager: pnpm workspaces** (decided 2026-12-06). Language: TypeScript strict. Tests: vitest. Run `pnpm install`, `pnpm lint`, `pnpm test` from the root. Other decided tooling for the backend side: recipe content is written as YAML and compiled to JSON at build time; schemas and validation use zod.

## Hard rules

1. **Layers point down only.** UI -> Features -> Core + Ports. `backend/core` never imports React, React Native, Expo, Supabase or any other layer.
2. **Platform-specific code only behind a Port** (`RecipeRepository`, `UserRepository`, `Notifier`, `ShareIntake`, `ScreenAwake`, `Storage`, `RecipeAssistant`, `Analytics`). Adapters are injected at runtime. A new platform means new adapters, not changes in core or features.
3. **No hardcoded UI text.** Every user-facing string goes through `frontend/i18n`. Never write Hebrew or English literals in a component. A lint rule will enforce this.
4. **RTL-safe styling.** Use logical values (`start`/`end`, `marginStart`, ...), never `left`/`right`.
5. **The recipe template is the contract** (SPEC.md §6). Manual, URL, TikTok or AI-generated recipes all end up in the same structure:
   - every text field is `{he, en}`; a missing language falls back and is flagged;
   - `ingredients[].ref` points to an ingredient record, never free text;
   - amounts are stored in one internal metric unit (g, ml, piece); display converts;
   - `tags`/`allergens` are computed from ingredients and confirmed by hand; contradictions are errors.
6. **Timers store the end time**, not the remaining time.
7. **Content is data.** A new recipe is a new file in `backend/content`, not a code change. No recipe enters the catalog without human approval. Never store the original source (video, image, full text); store the rewritten template, a source link and the creator credit.
8. **Simple first.** No new layers, services, caches or databases without a proven need.
9. **No secrets in code.** Environment variables only; `.env` is gitignored (`.env.example` is allowed).
10. **Naming:** code and identifiers in English. Code comments in English or Hebrew.
11. **Allergen info is guidance only** and always shown with the disclaimer.

## Tests

- `backend/core` has unit tests, especially units, conversions and scaling, where bugs are silent.
- `backend/tools/validate` runs on every recipe before merge.
- Every PR must pass CI (`.github/workflows/ci.yml`: lint + test). CI skips steps that don't exist yet, so add `lint` and `test` scripts as soon as there is code.

## Who owns what

Two developers, each on a separate part. Ownership is enforced through `.github/CODEOWNERS`.

| Side | Paths | Owner |
|---|---|---|
| Backend / logic / content | `backend/` (all of it) | noam-lev |
| Frontend / UI | `frontend/` (all of it) | shoham717 |

Shared files (`CLAUDE.md`, `SPEC.md`, root config, CI) are owned by noam-lev.

Cross-side changes: if your work needs a change on the other side (for example a new Port or a change to the recipe type that the UI consumes), open a small PR for the interface first and tell the owner about it (and in the agent log), rather than editing their code inside a feature PR.

## Branches and PRs

- `dev` is the default and integration branch. `main` is the stable branch.
- Flow: a branch from `dev` named by the rules below -> PR into `dev` -> after review and green CI, merge. `dev` -> `main` by PR when a stable point is reached.
- **Branch names must say what the branch does:** `<type>/<area>-<what>`, English, lowercase, kebab-case.
  - `type`: `feature`, `fix`, `refactor`, `docs`, `chore` (config, CI, dependencies), `content` (recipes only).
  - `area`: `core`, `content`, `adapters`, `tools`, `app`, `i18n`, `tokens`, `ci`, `repo` (repo-wide). Backend areas live in `backend/`, frontend areas in `frontend/`.
  - Examples: `feature/core-unit-conversion`, `fix/app-timer-bar-rtl`, `content/shakshuka-quick`, `chore/ci-node-version`.
  - Not allowed: generic or tool-generated names such as `claude/...`, `test`, `wip`, `patch-1`, `my-branch`. AI agents must rename or create the branch by these rules before pushing.
  - Delete the branch after its PR is merged.
- No direct pushes to `dev` or `main`; everything goes through a PR with green CI.
- **Reviews:** noam-lev's PRs are not reviewed by shoham717. Never request her review on them; noam merges his own PRs. Who reviews shoham717's PRs is up to her.
- Keep PRs small and on one side when possible. Describe what changed, why, and how it was tested.
- Every PR into `dev` adds an entry to [docs/AGENT_LOG.md](docs/AGENT_LOG.md) (see below).
- A new decision goes into SPEC.md §13 (decision log) with a date, in the same PR. Don't leave decisions only in chat.

## Agent log (required)

[docs/AGENT_LOG.md](docs/AGENT_LOG.md) is the running record of what was merged into `dev` and by whom, so each developer and agent can catch up on the other side's work.

- **Every PR into `dev` must add one entry**, newest on top, as part of the PR itself, so the entry lands with the merge. Direct pushes to `dev` are not allowed, so do not add it after merging.
- If a PR was merged without an entry, add the missing entry in your next PR.
- Entry format: date, author and agent, PR link, a short summary of what was done and added, and the files or areas touched. Mention new dependencies, new Ports or template changes, and anything the other side has to act on.
- Before starting work, read the newest entries to see what changed since you last worked.

## For AI assistants

- Read SPEC.md sections relevant to the task, the newest entries in docs/AGENT_LOG.md, and [docs/TASKS.md](docs/TASKS.md) before writing code. Work only on tasks marked `Ready` for your side; if none is assigned, ask your developer.
- Add your entry to docs/AGENT_LOG.md in every PR into `dev`.
- Stay inside your developer's side unless the task says otherwise; flag cross-side needs instead of silently editing.
- Don't promote a **[הצעה]** to decided on your own. Ask, or note it in the PR.
- Don't add dependencies casually; mention every new dependency in the PR description.
