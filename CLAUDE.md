# Bly Analytics, agent instructions

The marketing and lead-capture site of Bly Analytics, a small digital
consultancy in Djibouti (web platforms, data analysis, government
digitisation) selling to East African businesses and institutions. One
Next.js app at the repository root, deployed on Vercel at
`https://www.blyanalytics.com`; French by default, English under `/en`.
`context/business-card.md` also documents printed collateral (business
card, event flyer) built from the same brand tokens, outside the app.

## Rules (always apply, set by the project owner)

- Never start or stop dev servers (`pnpm dev`, `next dev`), Docker
  containers or SSH tunnels. The owner runs them; give them the exact
  commands and the steps to verify a change.
- The agent runs installs itself (`pnpm add`, `pnpm dlx …`), one command per
  approval prompt, after saying what it installs and why. Before: check
  the version exists and its release age (a release under two weeks old:
  pin the previous one), and prefer exact or scoped changes. After: review
  anything new before it is used (install scripts, a new skill's files and
  load-time commands) and run lint and the build.
- The agent runs `git add` / `git commit` / `git push` itself, one command
  per approval prompt, after showing the commit message; it never asks the
  owner to paste git commands. Never force-push or rewrite pushed history
  without an explicit request. A push to `main` deploys to production
  (Vercel): say so before pushing. Commit from the Bash tool (Git Bash):
  heredocs for multi-line messages, not PowerShell here-strings. Push from
  PowerShell (`git push origin main`): Git Bash can't open the credential
  prompt.
- Never add a `Co-Authored-By` or any AI attribution line to commits or PR
  descriptions.
- Package manager: pnpm only, pinned in `package.json` (`packageManager`)
  and run on Vercel through Corepack (`ENABLE_EXPERIMENTAL_COREPACK=1`).
  `pnpm-lock.yaml` is the only lockfile: never run `npm install` or
  `npx` here (they would add `package-lock.json` or bypass the lock). pnpm
  settings live in `pnpm-workspace.yaml`: `minimumReleaseAge` enforces the
  two-week rule on every install, and a dependency with an install script
  must be reviewed and set in `allowBuilds` (pnpm fails the install
  otherwise). Upgrade pnpm itself under the same two-week rule.
- Talk to the owner in English. UI copy: French first (default locale,
  root URLs), English second (`/en`). Every visible string exists in both.
- Never use the em dash (U+2014) in anything new or edited: UI copy,
  documents, code comments, commit messages and these docs. Use a comma,
  colon, parentheses or a new sentence instead. Older site copy still has
  some (tracked in Next Up); remove them from any string you touch. Only
  exception: third-party or generated files never hand-edited
  (`AGENTS.md`, `components/ui/`). Check with
  `LC_ALL=C.UTF-8 grep -rnP '\x{2014}' --exclude-dir=node_modules --exclude-dir=.next .`
  (also look for `&mdash;`) before committing.
- Personal data: the contact (quote request) form is the only personal
  data: name, email, company, phone and the project details. It is
  relayed by email through Resend, never stored, and never written to
  logs.
- Content: never invent client facts, figures or claims. Case-study copy
  comes only from the client's live site or from the owner. Never state
  the team's headcount (the site says "small team" on purpose).
- Tailwind lint: whenever lint suggests a canonical class
  (`suggestCanonicalClasses`, e.g. `text-[var(--x)]` to `text-(--x)`,
  `max-w-[920px]` to `max-w-230`) on a file you touched, fix it; don't
  leave it.
- Present options in plain text, never as visual widgets or sketches.
  When refactoring, one component per conversation.
- Production hygiene: whenever you build or change anything that will be
  deployed, apply the rules in `context/security.md` (A05: HTTPS only,
  security headers on the host, don't reveal the stack, no secrets in the
  bundle) and say which you can't apply. Before calling a deployment done,
  remind the owner to check the live URL with SSL Labs,
  securityheaders.com and Mozilla Observatory (grade A).
- Infra-critical config (framework config keys, `proxy.ts`, Vercel
  settings, engine or library APIs): verify against the installed package
  or current docs, never from memory. This is Next.js 16: read the guide in
  `node_modules/next/dist/docs/` before writing Next code (see
  `AGENTS.md`).

## Sessions

- Start with `/start-session`, end with `/end-session` (project skills in
  `.claude/skills/`).

## Context files, read by tier, not all at once

Always, before any work (where we are + what we are building):

- `context/progress-tracker.md`: state, next steps, open questions
- `context/project-overview.md`: what, for whom, scope
- `context/architecture.md`: structure, routes, SEO, i18n, invariants

When the task needs it:

- Writing or changing code → `context/code-standards.md`
- Building or changing screens → `context/ui-context.md`
- Touching the contact form, personal data, logging, dependencies,
  headers or external calls → `context/security.md`
- Planning or splitting work, unclear requirements →
  `context/ai-workflow-rules.md`
- Business cards, flyers or other printed collateral →
  `context/business-card.md`

## Keeping them true

- Update `context/progress-tracker.md` after each meaningful change.
- If a change makes another context file untrue, update that file before
  continuing.
- `pnpm context:check` catches mechanical drift (paths, routes,
  folders, scripts).
