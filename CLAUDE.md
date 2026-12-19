# Janice Chew portfolio

Janice's personal portfolio website: public About and project pages for visitors, plus a private admin area (`/admin`) where Janice signs in to edit the About text and add, reorder, publish or hide projects.

## The owner

The owner is **not a software engineer**. Use plain English, explain a technical term the
first time it appears, and end each stage with a short "what just happened" summary.
Add new technical terms to `docs/learning/glossary.md`.

## Stack and commands

| | |
|---|---|
| Stack | React 19 + Vite 6 (front end, `src/`) · a small Node server with no framework (`server.js`) · content saved in `data/content.json` (no database) |
| Deploy target | Any host that runs a Node app (not static-only). Needs `ADMIN_EMAIL` and `ADMIN_PASSWORD` set, and `data/content.json` on storage that survives restarts. See `docs/deploy.md`. |
| Install | `npm ci` |
| Run locally | `npm run build`, then `npm start` → <http://localhost:3000> (admin at `/admin`). `npm start` reads `.env`, which the owner creates from `.env.example`. |
| Type check | Not set up yet (the site is plain JavaScript, no TypeScript). Skip. |
| Lint | Not set up yet. Adding ESLint is a good first chore (needs the owner's OK for the new dependency). |
| Unit and integration tests | Not set up yet. Adding Vitest is a good first chore (needs the owner's OK for the new dependency). |
| Browser tests (code) | Not set up yet. Use `/test-e2e` with the plain-English tests in `tests/e2e/`. |
| Build | `npm run build` (writes `dist/`) |

Every agent runs **type check, lint and tests** before saying any work is done. Until those exist, run `npm run build` and `npm audit --audit-level=high`, and check the change in the browser with `/test-e2e`.

## How work flows (the SDLC loop)

Run `/sdlc` for the whole loop, or each stage on its own:

1. **Requirements**: `/grill-me`, then `/to-spec` → `.scratch/<feature>/spec.md` · 👤 owner approves
2. **Design**: `/design` → `.scratch/<feature>/design.md` (+ `docs/adr/` when a decision is hard to reverse)
3. **Plan**: `/plan` → `.scratch/<feature>/plan.md` (+ tickets via `/to-tickets` for big work)
4. **Build**: `/build`, test-first with the `tdd` skill
5. **Test**: `/test`, then `/test-e2e`. Failures → `/fix-tests`, **max 3 tries**, then stop and ask.
6. **Review**: `/review`. Findings → fix → re-review, **max 2 rounds**.
7. **Document**: `/document`
8. **Release**: `/pr` · 👤 owner approves and merges
9. **Learn**: `/journal` and `/retro`

Everything for one feature lives in **one folder**: `.scratch/<feature>/`.
The rules every change must meet are in `DEFINITION_OF_DONE.md`.

## Rules

- Never read, print or commit secrets. `.env*` files are off-limits; use `.env.example` for names only.
- Never weaken a test to make it pass. Fix the code, or explain why the test is wrong.
- Never push to `master` (this repo's main branch). Work on a branch and open a pull request.
- Log with the app's logger, never `print`/`console.log` (the app has no logger yet; the one `console.log` in `server.js` is the start-up line). Never log personal data (see `CODING_STANDARDS.md`).
- Ask before adding a new dependency, and say why it's needed.
- When stuck after the retry limit, stop. Write what was tried in `.scratch/<feature>/run-summary.md` and ask.

## Agent skills

### Issue tracker

Local markdown under `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root, created when first needed. See `docs/agents/domain.md`.
