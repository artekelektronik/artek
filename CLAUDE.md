## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues for `artekelektronik/artek` (via the `gh` CLI). See `docs/agents/issue-tracker.md`.

### Triage labels

Default canonical labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

## The live database is off limits

`apps/stok/.env.local` has held `DATABASE_URL` for the **live production database** (Neon, project artek-stok, branch main). On 2026-12-14 an agent emptied it by running the integration tests with a test file that imported `db` before `openTestDatabase`, so the reset ran against production. Never again:

- Never delete, change or add data in the live database, and never empty or reset it, whatever the reason. Anything that writes to it, the user does themselves.
- Never run tests, migrations (`db:migrate`, `drizzle-kit`), or seed or fix-up scripts against any database that isn't on this computer.
- Never set `ALLOW_LIVE_DB=1`. It exists for a person running a one-off script on purpose. If `DATABASE_URL points at …, not at this computer` or `Refusing to run drizzle-kit` stops you, the guard is working: tell the user. Never weaken or work around `db/local-only.ts`, `drizzle.config.ts` or `scripts/db-read.ts`.
- Run the integration tests only with `TEST_DATABASE_URL` set to a throwaway **local** Postgres whose database name contains `test` (for example `postgres://postgres@localhost:5433/stok_test`). Never point it at Neon or any shared database.
- Under the test runner `db/index.ts` connects only to `TEST_DATABASE_URL`, and only if its name contains `test`, never to `DATABASE_URL`. Never weaken that check.
- To debug live data when the user asks: `pnpm --filter stok db:read "select …"`. It uses the read-only role in `LIVE_READONLY_DATABASE_URL` and refuses a role that can write. If that variable isn't set, ask the user; don't use another connection string or connector instead. Select only the columns and rows you need. This repository is public, so customer data never goes into an issue, PR, commit or test.
- If something touches the live database by mistake, stop at once and tell the user what happened and when, so they can restore it in Neon (history is kept only 6 hours on the Free plan).

## Know which branch and database you are on

Before you edit files, and again before any command that touches a database, run `pnpm --filter stok db:where`. It prints the git branch and where each database variable points, and connects to nothing. Say in your reply which environment you worked in.

| Environment | Code | Database |
|---|---|---|
| Local | your git branch | Postgres on this computer |
| Preview | a pull request's branch | the Neon branch `preview/<git-branch>`, once #195 is set up; until then treat a preview's data as live |
| Production | `main` | the Neon branch `main` |

- Reproduce a bug locally with sample data first (`scripts/seed-*.ts`). Read live data only when the bug depends on it.
- Preview builds must not run migrations until #195 confirms that each preview has its own Neon branch.

## Branches: one per task, removed when it is merged

- Start from the latest `main`: `git fetch --prune`, then `git switch -c <name> --no-track origin/main`. Never commit to `main`.
- Other agents and people may be working in the same folder. Run `git status` first; if there are changes you didn't make, leave them and use a separate worktree.
- Once your pull request is merged, clean up what you made: switch to `main`, `git pull --ff-only`, remove your worktree, then delete your local branch. Pull requests are squash-merged, so `git branch -d` refuses; use `git branch -D <name>` only after `gh pr view <number> --json state,headRefOid` shows `MERGED` and the same commit as `git rev-parse <name>`.
- Delete only branches you created for the task. Never delete someone else's branch, a `backup/*` branch, or one with commits that aren't in a merged pull request, unless the user names it.

## Vercel builds only the app that changed

The site (Vercel project `artek`, `apps/ferritnuve`) and Artek Stok (`artek-stok`, `apps/stok`) deploy from the same repo. Each app's `vercel.json` sets `"ignoreCommand": "npx turbo-ignore"`, so a push builds a project only if its app, or a package it uses (`@artek/ui`, `@artek/catalog`), changed since that project's last deployment.

- Keep `ignoreCommand` in both `vercel.json` files. A new app deployed on Vercel gets the same line.
- An app that starts using a workspace package lists it in its `package.json` dependencies (`workspace:*`). Otherwise turbo-ignore won't rebuild that app when the package changes.
- A push that only changes docs (`README.md`, `CLAUDE.md`, `docs/`) builds neither app. To force a deploy, redeploy from the Vercel dashboard.
- Build time doesn't count toward Fluid Active CPU. CPU comes from functions serving requests, so keep pages cached.

## Coding guidelines

Adapted from [andrej-karpathy-skills](https://github.com/multica-ai/andrej-karpathy-skills) (MIT).

Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

### 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

### 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

### 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

### 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

---

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.
