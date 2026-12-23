# Progress Tracker

Update this file after every meaningful implementation change.

## Current Phase

- Production. The site is live on Vercel and indexed by Google (homepage
  confirmed 2026-08-29). The SEO initiative is in its waiting-and-authority
  stage: the technical fixes, French-default routing, French copy, client
  projects and the `/work` page are all deployed (session 8 deploy
  confirmed live 2026-12-10: `/work`, `/work/fdjh`, `/en/work` answer 200).

## Current Goal

- Reach a visibility score of about 90/100 (`project-overview.md`): get
  every page indexed in both languages, add authority (backlinks, Google
  Business Profile) and content depth (`/articles`). First, close the
  security findings of 2026-12-10 (`security.md`).

## Completed

- 2026-07-24, SEO audit: on-page SEO solid, but the site was not indexed;
  causes found (new domain, no backlinks, French not crawlable, thin site,
  `<html lang="en">`).
- 2026-07-24, Canonical host: `lib/seo.ts` with `SITE_URL =
  https://www.blyanalytics.com` as the single source, used by layout,
  sitemap, robots and case-study metadata (the bare domain 308-redirects
  to `www`, so it can't be canonical).
- 2026-07-24, `/services` and `/contact` as real indexable pages with
  their own metadata; nav and footer link to them (owner chose full-page
  navigation for the internal-linking signal). `data-scroll-behavior` on
  `<html>`. Committed `01b7c5f`.
- 2026-08-29, French-default routing: `proxy.ts` + `app/[locale]/`, French
  at `/`, English at `/en`, `lib/i18n.ts`, per-locale metadata and
  hreflang, `lang` from the URL everywhere, shared `Navbar` on every page
  with a locale toggle that keeps the current page. Committed `1b96deb`.
- 2026-08-29, French copy targeting real searches ("conseil digital",
  "analyse de données") in titles, descriptions and visible copy.
  Committed `44486c5`. Search Console: `www` homepage "Page is indexed".
- 2026-09-10, Team headcount made vague ("petite équipe / small team"),
  role cards regrouped into three capability cards. Committed `bcfc053`.
- 2026-09-11, Business card (French front, English back, vCard QR with
  brand-coloured eyes, decode-verified). Spec in `context/business-card.md`.
- 2026-10-02, Client projects: FDJH (`fdjh.org`) and RNPH (`rnph.org`) with
  copy taken from their live sites; hero "Livré pour" line; LexDj labelled
  as Bly's own public-interest initiative. Both client sites credit Bly
  with a footer link (first backlinks).
- 2026-10-02, `/work` "Réalisations" page and a case-study page for every
  project (optional `stack`, `stat`, `decisions`, new `highlights`);
  hover preview cards with static screenshots in `public/work/`.
- 2026-10-02, `next-themes` "Encountered a script tag" warning fixed
  (nested provider removed, inert client `scriptProps`).
- 2026-10-02, Event trifold flyer (French and English, QR to the site).
  Committed with the above as `45cef89` (2026-10-03).
- 2026-12-10, Adopted the owner's project template: `CLAUDE.md` rules,
  context files restructured, new `context/security.md` (OWASP review of
  the live site and `npm audit`), `/start-session` and `/end-session`
  skills, `scripts/check-context.mjs` (`npm run context:check`). No app
  code changed. Committed and pushed as `80bcc44`.
- 2026-12-10, Security dependency fixes (`security.md`, A06): `next` and
  `eslint-config-next` 16.2.4 to 16.4.6 (16.5.x under two weeks old),
  `zod` to 4.6.7, all pinned exact; `shadcn` moved to `devDependencies`.
  `npm audit --omit=dev`: 29 advisories (3 critical) down to 5 (0
  critical, residuals accepted in `security.md`). Build passes; lint
  unchanged (the same 10 pre-existing problems). Committed `b78987e`,
  pushed, deploy confirmed live by the owner.
- 2026-12-10, Security headers (`security.md`, A05): `poweredByHeader:
  false` and `headers()` in `next.config.ts` (CSP without nonces so pages
  stay static, nosniff, `X-Frame-Options: DENY`, Referrer-Policy,
  Permissions-Policy, COOP). Build passes, all pages still static.
  Committed `0544cc2`, pushed without a local browser check (owner's
  choice); live headers confirmed with curl on `/`, `/en`, `/work`,
  `/en/work/fdjh`, `/contact`, `/opengraph-image`, `/sitemap.xml`, no
  `X-Powered-By`. Graded: SSL Labs A+, securityheaders.com A, Mozilla
  Observatory B+ (`'unsafe-inline'` in `script-src`, see `security.md`
  A05). Owner chose to stay static and accept these grades (Architecture
  Decisions). Owed: owner's browser click-through on production (console
  CSP errors).
- 2026-12-10, RGPH-3 video series started (outside this repo, in
  `../bly-rgph3-videos`): short French videos that explain the census
  reports, for LinkedIn and other networks, as an authority channel.
  Episode 0 ("pourquoi cette série") and Episode 1 (Tome 1) fact sheets
  and scripts written; HyperFrames 0.9.96 installed (pinned, telemetry
  off, skills copied locally); Episode 0 voice-over generated with
  ElevenLabs (owner's cloned voice) and approved. Not a git repo yet.

- 2026-12-23, Quote form + contact-form protection (`security.md` A04):
  the 3-field contact form became a "Demander un devis" form (name,
  email, company, phone, need, subject, budget with a USD/EUR/FDJ toggle,
  timeline, description) with options in `lib/quote-options.ts`; section
  stacked above a full-width card; auto-reply removed; honeypot; the
  action now checks Resend's returned `error`; localized field errors;
  `--field-border` and `--danger` tokens. Lint clean on touched files,
  build passes, pages still static, production audit unchanged (5
  accepted). Committed and pushed without a local browser check (owner's
  choice, form first, pnpm switch after).
- 2026-12-23, pnpm switch (Next Up 6), on branch `chore/pnpm`: pnpm
  12.28.0 pinned in `packageManager` (12.29+ under two weeks old);
  `pnpm-lock.yaml` made with `pnpm import` from `package-lock.json` (same
  versions, checked package by package), `package-lock.json` removed;
  `pnpm-workspace.yaml` with `minimumReleaseAge: 20160` and `allowBuilds`
  (`msw`, `unrs-resolver`: false). `pnpm install --frozen-lockfile`
  passes the supply-chain checks; lint unchanged (the same 10
  pre-existing problems), build passes, `pnpm audit --prod` 7 (3 newly
  counted Babel build-tool advisories, accepted in `security.md` A06).
  CLAUDE.md, context files, skills and README now say pnpm. Committed
  `35bfa62`; Vercel preview of the branch built with pnpm 12.28.0 (owner
  read the log, Corepack variable set), then fast-forwarded into `main`
  and pushed.

## In Progress

- Quote form (2026-12-23, pushed): owner's check on production owed
  (`/contact`, `/en/contact`, homepage; light and dark; phone width; one
  real submission arrives, no email to the typed address), then the
  Vercel firewall rate-limit rule (`security.md` A04), then a test that a
  6th submission in 10 minutes gets a 429.
- pnpm switch (2026-12-23, in production, deploy completed, `/contact`
  answers 200): owner checks the production build log also shows pnpm
  12.28.0. The `chore/pnpm` branch is deleted (local and GitHub).
- Quote form UI polish, deferred by the owner (2026-12-23) to a later UI
  pass with skills the owner will provide: text size (16px inputs and
  14px bold labels feel bigger than the old form; option: 14px from `sm`
  up, 16px kept on phones for iOS zoom) and layout (back aside: 1/3
  sticky heading + 2/3 form keeps the two-column field grid).

- Owed by the owner: a browser click-through of production with the
  console open, looking for CSP errors (headers unit, `0544cc2`).
- RGPH-3 video series (marketing, outside this repo, in
  `../bly-rgph3-videos`): Episode 0 voice-over generated and approved;
  scenes not built yet. Its own state is in that folder's `PROGRESS.md`.
- `pnpm lint` fails (pre-existing, not from this session): 3 React
  Compiler `set-state-in-effect` errors (`components/footer-section.tsx`,
  `components/navbar.tsx`, `hooks/use-theme-toggle.ts`) and 7 unused-import
  warnings (`app/[locale]/page.tsx`, `components/hero-section.tsx`,
  `components/services-section.tsx`). Fix as a cleanup unit (Next Up 8) so
  lint can gate the next units.

## Next Up

1. **Security fixes** (`security.md`, findings log): contact-form abuse
   protection is in code (2026-12-23, In Progress); what remains is the
   Vercel firewall rate-limit rule, set by the owner after the deploy.
2. **Search Console**: request indexing for `/en`, `/services`,
   `/en/services`, `/contact`, `/en/contact`, `/work`, `/en/work` and every
   `/work/{slug}` in both locales. Then check the coverage report: has the
   homepage snippet picked up the French title, is the `/en` tree indexed?
3. **Google Business Profile** as a service-area business (Djibouti), no
   storefront needed: strong for "service + Djibouti" queries. Owner does
   it at business.google.com.
4. **Backlinks**: a LinkedIn post from the company page linking to the
   site; a credit link on the doctor booking platform (Docto-Djib); a
   directory listing (Clutch or a Djibouti directory, to find).
5. **Em dash cleanup** in existing site copy and code comments (owner
   rule): about 125 in `lib/projects.ts`, `components/`, `app/`, `lib/seo.ts`
   and `actions/contact.ts`. Copy change, so the owner reviews the French
   wording.
6. **pnpm switch**: done 2026-12-23 (Completed).
7. **Accessibility pass** (`ui-context.md` → Accessibility): `<main>` and a
   skip link on every page, reduced-motion support for entrances and
   magnetic effects, French `aria-label`s on French pages.
8. **Small cleanups**: fix the lint errors and warnings (In Progress);
   delete the dead `C` object in
   `app/[locale]/page.tsx`; `app/opengraph-image.tsx` still declares
   `runtime = "edge"` (Next 16.4 warns it is deprecated: move to the
   Node.js runtime) and the build warns that `metadataBase` is unset when
   it resolves (it sits outside the locale layout that sets it); add `url` + `preview` for Docto-Djib if it is
   public; re-capture `public/work/rnph.png` once rnph.org fills its hero
   placeholders (its meta description also still ends "TODO: description
   à confirmer.", flagged to the owner); re-check LexDj's indexed-text
   count against the live site.
9. **`/articles`** with Payload CMS: not started (no schema, no route).
10. **RGPH-3 episode pages on the site** (idea, not decided): one page
    per video episode (video, key figures, sources), as content depth for
    SEO and the link target of the LinkedIn posts. Decide once the first
    episodes are published.
11. **Start-up management tool** (owner's request, 2026-12-13, not
    scoped): an internal app behind a login to run Bly (clients, quotes
    and invoices with numbering and PDF, documents; projects and finances
    later). Agent's recommendation, not decided: its own app (e.g.
    `app.blyanalytics.com`), not inside this static marketing site.
    Scoping questions open (Open Questions). Own session.

## Open Questions

- Is the Search Console property domain-level or URL-prefix, and does it
  cover both `www` and the bare domain?
- Besides fdjh.org and rnph.org, are there existing mentions (a business
  registry, partner sites) that only need a link added?
- Start-up management tool (Next Up 11): who logs in (owner only, or
  co-founders and partners)? Which modules first (suggested: clients,
  quotes and invoices)? Hosted on Vercel or the owner's VPS?

## Architecture Decisions

- 2026-12-23, pnpm replaces npm (owner's standard), run on Vercel through
  Corepack (owner): without it Vercel picks pnpm 9 or 10 from the
  lockfile and ignores `packageManager`. The two-week rule and the
  install-script review are now enforced by pnpm itself
  (`pnpm-workspace.yaml`). Validated on a branch preview build before
  `main`.

- 2026-12-22, Contact form sends no auto-reply to the sender (owner): it
  let anyone send Bly-branded emails to any typed address (A04). The
  on-page success message is the confirmation. Abuse protection is a
  honeypot plus a per-IP rate limit, so no third-party script and no CSP
  change.
- 2026-12-23, Quote form replaces the contact form everywhere (owner):
  one form, Bly's own style (layout from the owner's reference, not its
  rounded look), reply time "48 à 72 heures", budget brackets in USD with
  a USD/EUR/FDJ toggle on fixed rates (FDJ peg 177.721 exact, EUR 0.93
  approximate and marked "≈"; no live-rate API, so no third-party call).
  Rate limit as a Vercel firewall rule on the server action name, not
  code (no store needed, allowed on Hobby).
- 2026-12-10, RGPH-3 videos live in their own folder,
  `../bly-rgph3-videos`, not in this app (owner): different tooling
  (HyperFrames, ElevenLabs) and no reason to touch the deployed site.
  Its decisions (two cuts per episode, pinned HyperFrames with local
  skills, ElevenLabs v4 with delivery notes) are recorded in its own
  `CLAUDE.md` and `PROGRESS.md`.
- 2026-12-10, CSP without nonces, pages stay static (owner): nonces
  would bring securityheaders.com and Mozilla Observatory to A+ but force
  every page into per-request rendering (no CDN cache, latency from the
  functions region). Accepted grades: SSL Labs A+, securityheaders.com A,
  Observatory B+. Revisit only if the site gains accounts, cookies or
  user content rendered back.

- 2026-12-10, Owner's project template adopted (owner): `CLAUDE.md` rules,
  tiered context files, session skills, drift check. npm kept until a
  dedicated pnpm unit, so tooling and docs don't change in one step.
- 2026-10-02, Static screenshots, not live iframes, for project previews
  (agent): iframes are heavy on mobile data, break silently
  on `X-Frame-Options`, and show whatever state the client site is in.
- 2026-10-02, Every project gets a case-study page; `stack` and the
  engineering write-up are optional because some clients don't want the
  stack disclosed, and inventing content would be fabrication.
- 2026-08-29, French is the default locale at root URLs, English under
  `/en` (owner): the audience is Francophone East Africa, and the root
  keeps the indexing history it already had.
- 2026-08-29, i18n through a native `app/[locale]/` segment, not next-intl
  (overkill for inline `{ en, fr }` copy) and not duplicated folders.
- 2026-08-29, `/articles` content will come from Payload CMS (owner),
  replacing an earlier Strapi idea nothing was built on.
- 2026-08-29, Shared `Navbar` on every page (owner), replacing the
  standalone pages' own headers.
- 2026-07-24, Nav "Services" and "Contact" go to real pages, not homepage
  anchors (owner): stronger internal-linking signal, accepting the loss of
  smooth-scroll from the nav.
- 2026-07-24, Canonical host is `https://www.blyanalytics.com`, centralised
  as `SITE_URL` (it matches Vercel's redirect target).

## Session Notes

- Start each session with `/start-session` and end it with
  `/end-session`. Both are project skills in `.claude/skills/`.
- Last session ended 2026-12-23: quote form (`a33ed2f`) and pnpm switch
  (`35bfa62`, `883414b`) both live. Owed by the owner: the quote form
  check on production with one real request; the Vercel firewall
  rate-limit rule and its 429 test (then mark A04 Protected in
  `security.md`); the production build log showing pnpm 12.28.0; SSL
  Labs, securityheaders.com and Mozilla Observatory on the live URL; the
  CSP click-through. Form UI polish waits for the owner's UI skills. The
  start-up management tool (Next Up 11) waits on its scoping answers.
  RGPH-3 video scenes continue in `../bly-rgph3-videos`.
- pnpm only since 2026-12-23 (`pnpm dev`, `pnpm add`): an `npm install`
  would bring back a `package-lock.json`; delete it if one ever appears.
- Before testing: the owner runs `pnpm dev` (port 3000). `.env` needs
  `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` for the
  contact form.
- The detailed history of sessions 1 to 8 (before 2026-12-10) is in git:
  `git show 45cef89:context/progress-tracker.md`.
- Known environment quirks (Windows, Git Bash):
  - `node -e "…" > file` fails in Git Bash ("stdout is not a tty"): let
    Node write the file itself.
  - Git Bash sets `HOSTNAME` to the machine's name, and `node --env-file`
    never overrides a variable already set: apply an env file over the
    environment in code (`util.parseEnv`) when the host matters.
  - Turbopack compiles `__dirname` to a virtual `/ROOT` path: read runtime
    files from the working directory and list them in
    `outputFileTracingIncludes`.
  - `grep -P` with `\x{2014}` needs `LC_ALL=C.UTF-8` in Git Bash.
  - `git push` from Git Bash fails ("could not read Username", no tty for
    the credential prompt). Push from PowerShell (`git push origin main`),
    which uses the saved Windows credentials (2026-12-10).
  - No `python` on the PATH: Python is the owner's Anaconda
    (`~/anaconda3/python.exe`, openpyxl 3.0.9). Without an activated
    env, Pillow fails to load its DLLs: prepend `~/anaconda3`,
    `Library/mingw-w64/bin`, `Library/usr/bin` and `Library/bin` to
    `PATH` for the command. PDFs come from LibreOffice
    (`soffice --headless --convert-to pdf`).
