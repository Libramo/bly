# Architecture Context

> Status (2026-12-10): production. One Next.js app, deployed on Vercel from
> `main` at `https://www.blyanalytics.com`; no database, no accounts.

## Stack

| Layer | Technology | Role |
| --- | --- | --- |
| Package manager | pnpm 12.28.0 (`pnpm-lock.yaml`), Corepack on Vercel | Installs, release-age and build-script policy |
| Framework | Next.js 16.4.6 (App Router) + React 19.2 + TypeScript strict | Routing, rendering, metadata and SEO APIs |
| Styling | Tailwind CSS v4 + CSS custom properties | Utility classes for layout, `var(--*)` tokens for theme |
| UI kit | shadcn/ui (`radix-nova` style), mostly hand-rolled | Only `components/ui/button.tsx` is generated |
| Theme | `next-themes` (`attribute="class"`) | Light/dark, no-flash script |
| Fonts | DM Sans + DM Serif Display via `next/font/google` | Downloaded at build time, served from the site |
| Animation | `motion/react` | Entrances, magnetic buttons, language-swap transitions |
| Email | Resend | Quote-request notification to Bly (no auto-reply) |
| Validation | Zod v4 | Quote form input |
| Tests | None yet | Lint + build are the checks |

## Package Management

- pnpm, pinned with `"packageManager": "pnpm@12.28.0"` in `package.json`
  (switched from npm 2026-12-23). `pnpm-lock.yaml` is committed and is the
  only lockfile: never run `npm install` or `npx`. A different global pnpm
  downloads and runs the pinned one (`pmOnFail: download`, the default),
  and pnpm 12 records it in a leading section of `pnpm-lock.yaml`.
- Vercel: picks pnpm from the lockfile ("pnpm 9 or 10" for
  `lockfileVersion: '9.0'`) unless Corepack is on. The project variable
  `ENABLE_EXPERIMENTAL_COREPACK=1` (Production and Preview) makes it run
  the `packageManager` version (Vercel docs, read 2026-12-23; Vercel
  calls Corepack experimental). Node.js stopped bundling Corepack from
  version 25, so keep the Vercel Node.js version at 24.x or lower, and
  read the build log ("pnpm 12.28.0") after any Node.js change.
- `pnpm-workspace.yaml` holds the pnpm settings: `minimumReleaseAge:
  20160` (14 days, the owner's release-age rule, enforced on every
  install) and `allowBuilds` (every dependency with an install script is
  listed after review; pnpm fails the install on an unlisted one).
  `msw` and `unrs-resolver` are dev-only and set to `false`.
- `dependencies` hold what runs in production; CLIs and build-only
  packages go in `devDependencies`, so `pnpm audit --prod` measures what
  ships. (`shadcn`, the CLI, is a devDependency.) pnpm installs
  optional peers, so it also counts `styled-jsx`'s Babel as production
  (`security.md` A06).
- `next`, `eslint-config-next` and `zod` are pinned to exact versions;
  upgrade them deliberately (release-age rule), never through a caret.

## System Boundaries

- `proxy.ts` (project root): Next.js 16's replacement for `middleware.ts`
  (the exported function is `proxy`, Node.js runtime only). Rewrites any
  request that does not start with `/en` to `/fr<path>` internally, so `/`
  serves the `fr` locale without a visible prefix while `/en` matches its
  segment directly. Its matcher skips `_next`, `api`, metadata files and
  anything with a file extension.
- `app/[locale]/`: every page, rendered per locale through
  `params.locale`. `app/[locale]/layout.tsx` is the true root layout (one
  `<html>`/`<body>`): `generateStaticParams` returns both locales,
  `<html lang={locale}>` is dynamic, fonts are loaded here, the JSON-LD is
  rendered with `next/script`, and `ThemeProvider` is mounted here, once.
- `app/` root (outside `[locale]`): `robots.ts`, `sitemap.ts`,
  `opengraph-image.tsx`, `globals.css`, `favicon.ico`, the metadata
  routes that are not per-locale pages.
- `components/`: sections and pages (hand-rolled). The standalone pages
  (`services-page.tsx`, `contact-page.tsx`, `work-page.tsx`,
  `case-study-component.tsx`) all use the shared `Navbar`. Its `#team`
  link only exists on the homepage, so `navHref` (in `navbar.tsx`) routes
  it through the homepage from other pages. Its locale toggle keeps the
  current page (`usePathname()` + `stripLocalePrefix`).
  `live-preview-link.tsx` is an outbound link with a hover screenshot
  card, portalled to `<body>` so `overflow-hidden` parents can't clip it;
  it also exports `BrowserFrame`.
- `components/theme-provider.tsx`: wraps `next-themes` and passes an inert
  `scriptProps.type` on the client only, so the layout remount on a
  language switch doesn't trigger React's "Encountered a script tag"
  warning. Never wrap a page in a second provider.
- `actions/contact.ts`: the only server action (`submitContact`, the
  quote form). Drops honeypot hits, validates with Zod, then sends one
  notification email to Bly through Resend. A Vercel firewall rule
  rate-limits it by name (`actions/contact.ts#submitContact`): renaming
  the file or the function disables the limit until the rule is updated.
- `components/contact-form.tsx`: the quote form ("Demander un devis"),
  used by `ContactSection` on `/` and `/contact`.
- `lib/`: `quote-options.ts` (the form's need, budget and timeline
  options, the USD/EUR/DJF bracket labels, the honeypot field name),
  `projects.ts` (single source of truth for project content),
  `seo.ts` (`SITE_URL`, `getSiteMetadata(locale)`, `organizationJsonLd`),
  `i18n.ts` (`Lang`, `LOCALES`, `DEFAULT_LOCALE`, `localizedHref`,
  `otherLocale`, `stripLocalePrefix`), `utils.ts` (`cn`).
- `hooks/use-theme-toggle.ts`: theme toggle state.
- `public/work/<slug>.png`: 1440x900 screenshots of live projects (hover
  cards, `/work` grid, case-study pages). Static; the re-capture command
  is documented on `Project.preview` in `lib/projects.ts`.

## Routes

All pages exist in both locales: French at the path shown, English under
`/en` (e.g. `/en/services`). Everything is public.

- `/` (homepage): `app/[locale]/page.tsx`, a `"use client"` page that
  reads the locale with `use(params)`.
- `/services`: expanded services.
- `/contact`: contact page around `ContactSection`.
- `/work`: the "Réalisations" / "Work" grid of every project.
- `/work/[slug]`: one case study per entry in `PROJECTS`, pre-rendered
  with `generateStaticParams` for every locale and slug.
- Metadata routes: `/robots.txt`, `/sitemap.xml`, `/opengraph-image`.
- No API routes. The contact form posts to the server action.

## i18n Model

- Native `app/[locale]/` segment (not next-intl, not duplicated folders).
  `fr` is the default locale at root URLs, `en` under `/en`, through
  `proxy.ts`.
- `lang` always comes from the route, never client state or `?lang=`.
  Server pages `await params` and pass `lang` down as a prop. Language
  toggles are real links to the sibling-locale URL (`localizedHref`), so
  each language is a distinct, server-rendered, crawlable document.
- Copy lives in each component's own `const C = { en, fr }` object, and in
  `lib/projects.ts` for projects. The `C` object in `app/[locale]/page.tsx`
  is dead code: `HeroSection` and `ServicesSection` own their copy, so an
  edit there never renders.

## SEO and Metadata

- `lib/seo.ts`: `SITE_URL` (`https://www.blyanalytics.com`),
  `getSiteMetadata(locale)` (title, description, keywords, OpenGraph with
  `locale`/`alternateLocale`, Twitter card, canonical and hreflang),
  `organizationJsonLd` (`Organization` + `WebSite`).
- `services`, `contact`, `work` and `work/[slug]` each export their own
  `generateMetadata` per locale (canonical + `alternates.languages`, OG),
  built from `SITE_URL`.
- `app/sitemap.ts` lists `/`, `/services`, `/work`, `/contact` and one
  entry per project slug, each with its `/en` alternate.
- `app/robots.ts` allows all crawlers and points to the sitemap.

## Storage Model

- None. Content is static: `lib/projects.ts` and per-component copy
  objects. Quote requests are relayed by email, never stored.
- Settings: `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` in a
  git-ignored `.env` locally and in the Vercel project settings.

## Auth and Access Model

- None. Public site, no sign-in.

## CI

- None. Vercel builds every push to `main`; there is no lint, audit or
  test gate before deployment.

## Deployment

- Vercel, production from `main`. The bare domain redirects (308) to
  `www`; Vercel serves HTTPS with HSTS. The other security headers and the
  CSP come from `headers()` in `next.config.ts` (`context/security.md`,
  A05).
- Environment variables live in the Vercel project settings (owner's
  account), never in the repository. Besides the Resend ones,
  `ENABLE_EXPERIMENTAL_COREPACK=1` (see Package Management).
- Firewall: one WAF rate-limit rule on the contact server action
  (`security.md` A04), set in the Vercel dashboard.

## Invariants

1. No database: content belongs in `lib/projects.ts` or component copy
   objects.
2. All theming goes through CSS custom properties (`var(--*)`), never hex
   values in components.
3. `lib/projects.ts` stays the single source of truth for project data;
   routes, cards and footers read from it, never duplicate it.
4. Adding a project or a team capability touches only data
   (`lib/projects.ts`, `components/team-section.tsx`), never routing code.
5. Canonical URLs and `metadataBase` use `https://www.blyanalytics.com`
   (`SITE_URL`): the bare domain redirects to `www`, so declaring it
   canonical contradicts the server. Never hardcode either domain: import
   `SITE_URL`.
6. Never list a redirecting URL in `sitemap.ts`.
7. `proxy.ts` is what serves French at `/`: never add a `middleware.ts`
   (Next.js 16 only recognises `proxy.ts`).
8. Every page exists in both locales, with its own metadata and hreflang
   alternates.
