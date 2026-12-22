---
name: end-session
description: End-of-session wrap-up for Bly Analytics (the blyanalytics.com site). Brings every context file in line with the code (mechanical drift check + re-reading the docs for every area touched), runs the checks, commits and pushes (the owner approves each git command; a push to main deploys), and leaves a "where we left off" note for /start-session. Use when the owner types /end-session, or says they want to stop, end or wrap up the session ("on s'arrête", "I'm done for today").
allowed-tools: Read, Glob, Grep, Edit, Write, Bash(git status:*), Bash(git log:*), Bash(git diff:*), Bash(git rev-list:*), Bash(curl -s:*), Bash(node -e:*), Bash(npm run context:check:*), Bash(npm run lint:*), Bash(npm run build:*), Bash(npm audit:*)
---

# End of session

Leave the project so the next session (`/start-session`) can resume in
seconds: context files true to the code, checks run, a commit ready for the
owner, and a clear note on what comes next.

## 0. Pick the path, and keep it cheap

Run one Bash call first:
`git status --short; git log --oneline -5; git rev-list --left-right --count origin/main...HEAD; git diff --stat`.

- **Short path**: nothing changed outside `context/`, `.claude/` and
  `CLAUDE.md` (no app code, no `package.json`, lockfile or config). Do
  only: update `context/progress-tracker.md` from the conversation (step
  2c), run `npm run context:check` once and the em dash check on the
  changed files, then commit and push (step 4) and a recap of 3 to 4
  lines. Skip 2a's re-runs, 2b, lint, build and audit: lint's state is
  already recorded in the tracker.
- **Full path**: anything else. Follow steps 1 to 5.

Either way:
- Don't re-read a file already read in this conversation unless it
  changed since; batch read-only commands into one call.
- Work done outside this repo for the business (client quotations,
  negotiations, amounts) never goes into a tracked file or a commit
  message (owner, 2026-12-22).

## 1. Work out what changed this session

- The conversation itself is the main source: units built, decisions
  taken, rules the owner set, bugs found, questions answered or raised.
- `git status --short`, `git log --oneline` since the date in
  `context/progress-tracker.md` → Session Notes, `git diff --stat`.
- New pages or routes, metadata or sitemap changes, `proxy.ts` changes,
  new projects in `lib/projects.ts`, new dependencies, Vercel or header
  changes.

## 2. Update the context files: wherever they are untrue

The next session trusts these files. Fix anything untrue or missing,
whoever caused it. Do not rewrite sections that are still correct, and
never invent behaviour or decisions that were not actually made.

Three passes, in order:

**a. Mechanical check.** `npm run context:check`
(`scripts/check-context.mjs`): paths named in the context files that no
longer exist, pages the docs never mention, folders missing from
`code-standards.md` → File Organization, unmentioned scripts. Fix every
finding in the docs; a deliberate mention of something that does not exist
yet goes in the script's `ignoredPaths` with a comment. Re-run until "no
drift found".

**b. Files touched → docs to re-read.** For each changed area, re-read the
whole matching context file and check every statement about that area:

| Changed | Re-read |
| --- | --- |
| Pages, `proxy.ts`, i18n | `architecture.md` (Routes, i18n Model, Invariants) |
| Metadata, sitemap, robots, JSON-LD | `architecture.md` → SEO and Metadata |
| `lib/projects.ts` | `project-overview.md` → What exists today, `ui-context.md` → Content conventions |
| Contact form, `actions/` | `security.md` (A03, A04, A09), `code-standards.md` → Server Actions |
| Components, styles, tokens | `ui-context.md`, `code-standards.md` |
| `package.json`, lockfile, `next.config.ts`, Vercel | `architecture.md` → Stack / Package Management / Deployment, `security.md` A05/A06/A08 |
| `CLAUDE.md`, `.claude/skills/**` | `ai-workflow-rules.md` |
| Business cards, flyers | `business-card.md` |
| Scope decisions in the conversation | `project-overview.md`, tracker → Architecture Decisions |

**c. Conversation.** Add what only the conversation knows: decisions,
owner rules, answered or new questions, manual checks owed.

In `context/progress-tracker.md`:
- **Current Phase / Current Goal**: true as of now.
- **Completed**: one dated line per finished unit (what, where, commit).
- **In Progress**: half-done work and what the owner still owes.
- **Next Up**: renumbered, finished items removed.
- **Open Questions**: remove answered ones (record the answer as an
  Architecture Decision); add new ones.
- **Architecture Decisions**: new decisions, each with its reason.
- **Session Notes**: replace the "Last session ended …" paragraph with
  today's date, what the owner must start before testing, the pending
  manual checks.

## 3. Run the checks (read-only for services)

- `npm run context:check` again (must print "no drift found") and
  `npm run lint` always. Fix canonical-class suggestions on touched files
  (owner rule).
- `npm run build` when app code, routes or dependencies changed.
- `npm audit --omit=dev` when dependencies changed; record new findings in
  `security.md`.
- The em dash check from `CLAUDE.md`, on the files changed this session.
- If anything fails, report it plainly and record it under In Progress.

## 4. Commit and push (the agent runs git, the owner approves)

Show the owner the file count from `git status --short` (flag any secret
or env file: never stage one; keep the owner's own unrelated edits out
unless asked) and the commit message (summary line + body listing the
session's units, **no `Co-Authored-By` or AI attribution line**). Then run
`git add` and `git commit -F - <<'EOF' … EOF` (Bash tool), then
`git push origin main` (PowerShell tool: Git Bash can't open the
credential prompt) yourself; the owner approves each at the permission
prompt. A push to `main` deploys to
production on Vercel: say so first. Never ask the owner to paste git
commands.

## 5. Final recap (≤ 8 lines)

- What was done this session (units, not file lists).
- Which context files were updated, and any older drift found and fixed.
- Check results (context check, lint, build, audit).
- Commit status: the pushed commit hash, or "nothing to commit".
- What the owner owes before next time, and the next planned step.
- Remind: next session, start with `/start-session`.
