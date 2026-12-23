# Security Context

> A checklist against the OWASP Top 10, assessed for this site. Update the
> relevant category whenever a change affects it or a finding surfaces.
> Status values: `Protected` / `Partial` / `Vulnerable` / `N/A` /
> `Not yet implemented`.
>
> Current state (2026-12-10): public marketing site on Vercel, no database
> and no accounts. The only personal data is the quote (contact) form,
> relayed by email and never stored. Highest open item: the contact
> form's rate limit (A04, a Vercel firewall rule the owner sets; the
> honeypot and the removal of the auto-reply are in the code). The critical Next.js advisory (A06) is fixed and
> live (`next` 16.4.6); security headers (A05) are live and graded (SSL
> Labs A+, securityheaders.com A, Mozilla Observatory B+, accepted).

## A01, Broken Access Control

- **Status**: N/A
- No accounts, no private pages, no API routes. Everything served is
  public by design.

## A02, Cryptographic Failures

- **Status**: Protected
- HTTPS only: Vercel serves TLS, sends
  `strict-transport-security: max-age=63072000`, and the bare domain and
  plain HTTP redirect (308) to `https://www.blyanalytics.com` (checked
  2026-12-10).
- The Resend key (`RESEND_API_KEY`) is server-only: no `NEXT_PUBLIC_`
  variable exists, the key is read only in the server action, and it
  lives in the git-ignored `.env` and the Vercel settings.

## A03, Injection

- **Status**: Protected
- The contact action parses every field with Zod before any other work
  (length limits on every text field, email format, a character set for
  the phone, and the need, budget, currency and timeline restricted to
  the values in `lib/quote-options.ts`).
- Form values are escaped with `escHtml` before they go into the email
  HTML (it does not escape `'`; every attribute that takes user input uses
  double quotes, keep it that way). Emails go through the Resend API
  (JSON), so there is no SMTP header injection.
- No database, no `eval`, no user-supplied code.

## A04, Insecure Design

- **Status**: Partial (Protected once the firewall rule below is live)
- Found 2026-12-10: no rate limit, CAPTCHA or honeypot, and each
  submission sent an auto-reply to the typed address with the typed name
  in it, so the form could send Bly-branded emails to anyone and burn the
  Resend quota.
- Fixed in code (2026-12-23, owner's decision of 2026-12-22): the
  auto-reply is gone (the only email goes to Bly, the on-page message is
  the confirmation); a honeypot field (`HONEYPOT_FIELD`,
  `lib/quote-options.ts`) gets a fake success and sends nothing. No
  third-party script, so no CSP change.
- Rate limit: a Vercel WAF rate-limit rule, set by the owner in the
  dashboard (Firewall): condition "Server Action Name" =
  `actions/contact.ts#submitContact` (needs Next.js 15.5+), key IP, fixed
  window, 5 requests per 10 minutes, action 429. Allowed on Hobby (1
  rate-limit rule among 3 custom rules). Counters are per region, so the
  limit is approximate; matching on a server action name runs after the
  proxy (Vercel docs, read 2026-12-23). Renaming the file or the function
  silently disables the rule.

## A05, Security Misconfiguration

- **Status**: Partial
- Production hygiene (owner rule): HTTPS only (redirect, HSTS), security
  headers on the host (`nosniff`, `X-Frame-Options`, `Referrer-Policy`,
  `Permissions-Policy`, CSP), nothing revealing the stack (no
  `X-Powered-By`, no version banner, no source maps), no secret in the
  browser bundle. Graded with SSL Labs, securityheaders.com and Mozilla
  Observatory before a deployment is called done.
- Applied: HTTPS + HSTS (Vercel), no secret in the bundle, no browser
  source maps (Next default).
- Applied 2026-12-10 (`0544cc2`, live, checked with curl):
  `poweredByHeader: false` and
  `headers()` in `next.config.ts` on every path: CSP,
  `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`,
  `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`
  (camera, microphone, geolocation, browsing-topics off),
  `Cross-Origin-Opener-Policy: same-origin`. HSTS stays with Vercel.
- CSP choice: no nonces, so `script-src` and `style-src` allow
  `'unsafe-inline'`. A nonce would force every page into dynamic
  rendering (Next docs); the site has no accounts, cookies or
  user-generated content rendered back, so the static pages win. Every
  other directive is `'self'` (no third-party origin is loaded),
  `object-src 'none'`, `frame-ancestors 'none'`. Hashes instead of nonces
  were ruled out: the inline scripts differ per page and per build, and
  `headers()` is computed before the pages exist.
  Vercel preview deployments: the CSP blocks the Vercel toolbar there.
- Not removable from the app: `server: Vercel` and `x-nextjs-*` headers
  (host-level).
- Grades, 2026-12-10 (after `0544cc2`): SSL Labs A+ (first Vercel IP; the
  second was still testing); securityheaders.com A, capped by the
  `'unsafe-inline'` warning; Mozilla Observatory B+ (80): the only
  deduction is `'unsafe-inline'` in `script-src` (-20), and the +20 of
  bonuses (COOP 10, Referrer-Policy 5, frame-ancestors 5) only count at
  90 and above. Removing `'unsafe-inline'` from `script-src` (nonces)
  should give A+ on both header tools. Owner's decision (2026-12-10):
  stay static, accept A and B+ (tracker, Architecture Decisions). Don't
  add nonces unless the site gains accounts, cookies or user content
  rendered back.

## A06, Vulnerable and Outdated Components

- **Status**: Partial
- `npm audit --omit=dev` (2026-12-10, first run): 29 advisories (3
  critical, 14 high), including a critical one against `next` 16.2.4 and a
  high one against `zod` < 4.6.6, most of the rest through the `shadcn`
  CLI sitting in `dependencies`.
- Fixed the same day: `next` and `eslint-config-next` pinned to 16.4.6
  (16.5.x was under two weeks old), `zod` pinned to 4.6.7, `shadcn` moved
  to `devDependencies`. Audit after: 5 advisories (1 high, 4 moderate, 0
  critical):
  - `source-map-js` < 1.2.2 (high) and `baseline-browser-mapping` < 2.11.0
    (moderate), both inside `next` 16.4.6 (through its `postcss` and
    browser-target data). Build-time tooling, not reached by visitors;
    they go away with the next `next` upgrade that bumps them.
  - `uuid` < 11.1.1 (moderate) through `resend` → `svix`: the advisory
    needs v3/v5/v6 called with a caller-supplied buffer, which the contact
    action never does. Recheck when `resend` updates `svix`.
- After the pnpm switch (2026-12-23), `pnpm audit --prod`: 7 findings (1
  low, 3 moderate, 3 high), the same installed versions as under npm.
  pnpm installs optional peers, so `@babel/core` (an optional peer of
  `styled-jsx`, inside `next`) now counts as production and brings 3
  advisories npm counted as dev: `@babel/core` <= 7.29.0 (low),
  `browserslist` <= 4.28.6 (high, reported twice), `semver` < 6.3.2
  (moderate). Accepted: Babel only runs in Next's build tooling, the site
  doesn't use styled-jsx, and none of it is reached by visitors. Recheck
  at the next `next` upgrade.
- No automatic audit (no CI). Run `pnpm audit --prod` at every
  `/end-session` that touches dependencies.
- New dependencies: version and release age checked, install scripts
  reviewed, a release under two weeks old not taken (owner rule). Since
  2026-12-23 pnpm enforces both: `minimumReleaseAge: 20160` (14 days) and
  `allowBuilds` in `pnpm-workspace.yaml` (an unreviewed install script
  fails the install).

## A07, Identification and Authentication Failures

- **Status**: N/A
- No authentication.

## A08, Software and Data Integrity Failures

- **Status**: Partial
- `pnpm-lock.yaml` is committed and Vercel installs from it with the
  pinned pnpm (Corepack). The lockfile also records the pnpm release
  itself, and pnpm checks it against its supply-chain policies
  (release age, build scripts) on every install. No CI, so
  nothing blocks a push to `main` (lint, build, audit run only when
  someone runs them). No third-party scripts on the pages; the JSON-LD
  script is inline data.

## A09, Security Logging and Monitoring Failures

- **Status**: Partial
- The contact action logs only the Resend error name or message on
  failure (`console.error("[contact action]", …)`), never the form
  fields. Since 2026-12-23 it checks the `error` Resend returns (the SDK
  does not throw), so a failed send shows an error instead of a false
  success.
  Vercel keeps runtime logs. No alerting: a broken contact form (e.g. an
  expired Resend key) goes unnoticed until someone notices missing leads.

## A10, Server-Side Request Forgery

- **Status**: Protected
- The only outgoing call is the Resend SDK to its fixed API. No URL ever
  comes from request data. (Screenshots of client sites are captured
  offline by the owner, not by the server.)

## Findings Log

| Date | Category | Finding | Severity | Status | Fix / Notes |
| ---- | -------- | ------- | -------- | ------ | ----------- |
| 2026-12-10 | A06 | `next` 16.2.4 has a critical advisory (`npm audit`) | Critical | Fixed | Pinned `next` + `eslint-config-next` 16.4.6 (`b78987e`, live 2026-12-10) |
| 2026-12-10 | A06 | `zod` < 4.6.6 memory exhaustion advisory | High | Fixed | Pinned `zod` 4.6.7 (2026-12-10) |
| 2026-12-10 | A06 | `shadcn` CLI in `dependencies` pulls most advisories into the production audit | Low | Fixed | Moved to `devDependencies` (2026-12-10) |
| 2026-12-10 | A06 | Residual: `source-map-js`, `baseline-browser-mapping` (inside `next`), `uuid` (via `resend` → `svix`) | High / Moderate | Accepted | Build-time or unreached code paths; recheck at each dependency session |
| 2026-12-10 | A04 | Contact form has no rate limit or bot protection; the auto-reply goes to any typed address | Medium | Partial | Auto-reply removed and honeypot added (2026-12-23); per-IP rate limit is a Vercel firewall rule the owner sets (A04) |
| 2026-12-23 | A06 | Under pnpm, `styled-jsx`'s optional peer `@babel/core` counts as production: `@babel/core`, `browserslist`, `semver` advisories | Low / High / Moderate | Accepted | Build tooling only, same versions as under npm; recheck at the next `next` upgrade |
| 2026-12-23 | A09 | Contact action ignored the `error` returned by Resend: a failed send showed "Message sent" | Low | Fixed | `error` checked, generic error shown (2026-12-23) |
| 2026-12-10 | A05 | No security headers besides HSTS; `poweredByHeader` not disabled | Medium | Fixed | `headers()` + `poweredByHeader: false` in `next.config.ts` (`0544cc2`, live 2026-12-10); graded A+ / A / B+, accepted (static pages, no nonces) |
