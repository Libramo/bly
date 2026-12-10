# Security Context

> A checklist against the OWASP Top 10, assessed for this site. Update the
> relevant category whenever a change affects it or a finding surfaces.
> Status values: `Protected` / `Partial` / `Vulnerable` / `N/A` /
> `Not yet implemented`.
>
> Current state (2026-12-10): public marketing site on Vercel, no database
> and no accounts. The only personal data is the contact form, relayed by
> email and never stored. Highest open items: a critical advisory against
> the installed Next.js (A06), no security headers beyond HSTS (A05), and
> no abuse protection on the contact form (A04).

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
  (length limits on name and message, email format, `lang` enum).
- Form values are escaped with `escHtml` before they go into the email
  HTML (it does not escape `'`; every attribute that takes user input uses
  double quotes, keep it that way). Emails go through the Resend API
  (JSON), so there is no SMTP header injection.
- No database, no `eval`, no user-supplied code.

## A04, Insecure Design

- **Status**: Vulnerable
- The contact form has no rate limit, CAPTCHA or honeypot. Anyone can
  submit it repeatedly, and each submission sends an auto-reply to the
  email address typed in the form, with the typed name in it: the form can
  be used to send Bly-branded emails to arbitrary addresses and to burn
  the Resend quota. Fix: a honeypot field plus a per-IP rate limit, or
  Vercel BotID / Turnstile; consider dropping the auto-reply.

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
- Owed: no security headers are set (`next.config.ts` has no `headers()`
  and there is no `vercel.json`); `poweredByHeader: false` is not set; the
  response carries `server: Vercel` and `x-nextjs-*` headers (host-level,
  not removable from the app). Never graded with the three tools.

## A06, Vulnerable and Outdated Components

- **Status**: Vulnerable
- `npm audit --omit=dev` (2026-12-10): 29 advisories (3 critical, 14 high),
  including a **critical one against `next` 16.2.4** (fixed in later 16.x)
  and a high one against `zod` < 4.6.6. Most of the rest come in through
  the `shadcn` CLI, which sits in `dependencies` although it never runs in
  production: moving it to `devDependencies` makes the production audit
  honest.
- No automatic audit (no CI). Run `npm audit --omit=dev` at every
  `/end-session` that touches dependencies.
- New dependencies: version and release age checked, install scripts
  reviewed, a release under two weeks old not taken (owner rule).

## A07, Identification and Authentication Failures

- **Status**: N/A
- No authentication.

## A08, Software and Data Integrity Failures

- **Status**: Partial
- `package-lock.json` is committed and Vercel installs from it. No CI, so
  nothing blocks a push to `main` (lint, build, audit run only when
  someone runs them). No third-party scripts on the pages; the JSON-LD
  script is inline data.

## A09, Security Logging and Monitoring Failures

- **Status**: Partial
- The contact action logs only the Resend error on failure
  (`console.error("[contact action]", err)`), never the form fields.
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
| 2026-12-10 | A06 | `next` 16.2.4 has a critical advisory (`npm audit`) | Critical | Open | Upgrade to the patched 16.x release (respect the two-week release-age rule), rebuild, recheck |
| 2026-12-10 | A06 | `zod` < 4.6.6 memory exhaustion advisory | High | Open | Upgrade `zod` |
| 2026-12-10 | A06 | `shadcn` CLI in `dependencies` pulls most advisories into the production audit | Low | Open | Move to `devDependencies` |
| 2026-12-10 | A04 | Contact form has no rate limit or bot protection; the auto-reply goes to any typed address | Medium | Open | Honeypot + rate limit, or BotID/Turnstile |
| 2026-12-10 | A05 | No security headers besides HSTS; `poweredByHeader` not disabled | Medium | Open | `headers()` in `next.config.ts`, `poweredByHeader: false`, then grade with the three tools |
