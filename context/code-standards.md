# Code Standards

## General

- No em dash in new or edited text, comments included (owner rule,
  `CLAUDE.md`).
- DRY: a UI pattern or a piece of logic written twice becomes a shared
  component or function. Look for what already does it before writing.
- Keep modules small and single-purpose: one component, one concern.
- Fix root causes, not symptoms (don't patch a metadata bug with a
  redirect).
- Don't add abstractions, error handling or config for cases a static
  marketing site cannot have.
- Declare every package you import in `package.json`.
- Comments say why, not what: the reason or the probe behind a choice,
  with its date when it was checked against a version.

## TypeScript

- Strict mode everywhere. Avoid `any`: reuse the types in
  `lib/projects.ts` (`Project`, the bilingual `{ en, fr }` shape) and
  `lib/i18n.ts` (`Lang`) instead of inventing new shapes.
- Run the build for every change: it type-checks, lint doesn't.

## Next.js

- Read the guide in `node_modules/next/dist/docs/` before writing Next
  code: version 16 changed APIs and conventions (`AGENTS.md`).
- Server components by default; `"use client"` only where the browser
  needs it. `app/[locale]/page.tsx` is the one client page (it reads the
  locale with `use(params)`); don't split it just for the convention.
- Dynamic routes (`[locale]`, `[slug]`) use async `params`: `await params`
  in server components, `use(params)` in the client page.
- Every page exports its own `generateMetadata` per locale (title,
  description, canonical, hreflang, OpenGraph) from `SITE_URL`.
- Every new page lives under `app/[locale]/`, gets both locales, and is
  added to `app/sitemap.ts` with its `/en` alternate.
- `poweredByHeader: false` and no browser source maps (production
  hygiene, `context/security.md` A05). Security headers and the CSP live
  in `next.config.ts`: anything that loads from a new origin (a script,
  font, image host, analytics) needs its CSP directive updated there, or
  the browser blocks it.

## Server Actions

- Parse the input with its Zod schema before any other work, including
  any Resend call.
- Return a predictable state shape for `useActionState` so the form keeps
  working without JavaScript.
- Escape user input before putting it in email HTML (`escHtml` in
  `actions/contact.ts`). Never log form fields.
- A `"use server"` file exports only async functions (and types): shared
  constants go in `lib/` (e.g. `HONEYPOT_FIELD` in `lib/quote-options.ts`).
- Return error field names, not messages: the client shows them in the
  page's language. Resend's `send` returns `{ error }` and does not throw:
  check it.

## Styling

- Tailwind utility classes in JSX. Inline `style` only for values computed
  in JavaScript (motion transforms).
- Theme colours through CSS variable tokens in the Tailwind v4 canonical
  form (`bg-(--surface)`, not `bg-[var(--surface)]`), never hex. Tokens
  live in `app/globals.css` under `:root` and `.dark`.
- Fix every canonical-class lint suggestion on touched files (owner rule).
- Radii stay sharp (`rounded-[1px]`, `rounded-sm`, `rounded-none`); check
  `ui-context.md` before anything larger.

## Data and copy

- Project content belongs in `lib/projects.ts`, never inside a component.
- Each component keeps its bilingual copy in its own `const C = { en, fr }`
  object; no global dictionary file.

## Testing

- No test suite yet. Checks are `npm run lint` and `npm run build`, plus
  the owner's manual check in the browser. Add a runner (Vitest) when
  there is logic worth testing beyond the contact action.

## File Organization

- `app/`: `[locale]/` pages and the root layout, plus the non-locale
  metadata routes (`robots.ts`, `sitemap.ts`, `opengraph-image.tsx`),
  `globals.css` and `favicon.ico`.
- `components/`: hand-rolled sections and pages; `ui/` holds
  shadcn-generated primitives only (never hand-edited).
- `actions/`: server actions only, no UI.
- `lib/`: data and utilities (`projects.ts`, `quote-options.ts`, `seo.ts`,
  `i18n.ts`, `utils.ts`).
- `hooks/`: client hooks (`use-theme-toggle.ts`).
- `public/`: logos and `work/` screenshots.
- `scripts/`: `check-context.mjs` (`npm run context:check`).
- `context/`: the agent's files.
- `.claude/skills/`: the `/start-session` and `/end-session` skills.
