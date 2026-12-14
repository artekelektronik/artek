## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues for `artekelektronik/artek` (via the `gh` CLI). See `docs/agents/issue-tracker.md`.

### Triage labels

Default canonical labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

## The live database is off limits

`apps/stok/.env.local` holds `DATABASE_URL` for the **live production database** (Neon, project artek-stok, branch main). On 2026-12-14 an agent emptied it by running the integration tests with a test file that imported `db` before `openTestDatabase`, so the reset ran against production. Never again:

- Never run tests, migrations (`db:migrate`, `drizzle-kit`), seed or fix-up scripts, or any write against `DATABASE_URL` from `.env.local`.
- Run the integration tests only with `TEST_DATABASE_URL` set to a throwaway **local** Postgres whose database name contains `test` (for example `postgres://postgres@localhost:5433/stok_test`). Never point it at Neon or any shared database.
- In a test file, import nothing that reaches `db` at the top of the file: import it inside the tests, after `openTestDatabase()`. `openTestDatabase` throws if `db` was loaded first; never weaken that check.
- Reading the live database is for when the user asks, and only reads. Anything that writes to it, the user does themselves.
- If something touches the live database by mistake, stop at once and tell the user what happened and when, so they can restore it in Neon (history is kept only 6 hours on the Free plan).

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
