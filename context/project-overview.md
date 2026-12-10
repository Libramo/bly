# Bly Analytics

## Overview

Bly Analytics is a small digital consultancy based in Djibouti. It sells
web platforms, data analysis and dashboards, government digitisation,
healthcare tech, data pipelines and document automation to East African
businesses and institutions. This repository is its public website: the
main channel through which prospective clients discover the studio, check
its past work, and get in touch. The owner runs the studio and the site.

## Users

- Prospective clients (businesses, public institutions, associations,
  mostly French-speaking): understand what Bly does, see proof of
  delivered work, and send a message.
- Search engines: crawl both languages and index the studio for branded
  and "service + Djibouti" queries.
- The owner: receives contact-form leads by email.

## What exists today

- Homepage (`/`, `/en`): hero with a "Livré pour / Delivered for" client
  line, services, work teaser, team manifesto, contact section.
- `/services`: expanded service descriptions.
- `/work` ("Réalisations"): grid of every project, each with a case-study
  page at `/work/[slug]` (FDJH, RNPH, the doctor booking platform, LexDj).
- `/contact`: contact page; the form sends a notification to Bly and an
  auto-reply to the sender (Resend).
- Light/dark theme, French default with English under `/en`, per-locale
  metadata, hreflang, sitemap, JSON-LD.

## Goals

1. Turn visiting prospects into contact-form leads by showing capability
   (case studies) and credibility (team, approach).
2. Be findable: indexed and ranking for "Bly Analytics" and for service +
   region queries, **French first** ("boite analyse de données Djibouti",
   "conseil digital Djibouti", "digitisation gouvernementale Djibouti"),
   English second ("government digitisation Djibouti", "web platform East
   Africa"). Target: a visibility score of about 90/100 (technical,
   indexing and authority combined).
3. Serve French and English visitors without weakening either language's
   discoverability or experience.

## Language

- Owner and agent talk in English.
- UI copy: French is the default locale (root URLs), English lives under
  `/en`. Every visible string exists in both. No right-to-left need.

## Scope

### In Scope

- Marketing site content and structure.
- SEO: technical on-page SEO, indexing, discoverability of both
  languages, content depth, backlinks and authority.
- Contact-form lead capture.
- Planned: `/articles`, with content from Payload CMS (self-hosted,
  TypeScript-native). Not started.

### Out of Scope (for now)

- Accounts and authentication (marketing site only).
- The products shown as case studies: each is a separate deployment,
  only referenced here (LexDj runs at `lexdj.blyanalytics.com`).
- Paid ads and SEM (organic only).
- Printed collateral is not app code: its spec lives in
  `context/business-card.md`.

## Success Criteria

1. `site:blyanalytics.com` returns the site's pages (done 2026-08-29 for
   the homepage).
2. "Bly Analytics" ranks on page 1.
3. French and English pages are each crawlable and indexed.
4. Technical SEO and the overall visibility score reach about 90/100.
5. Contact-form leads grow as organic traffic grows.

## Reference material

- Client sites credited on the site, and the source of their case-study
  copy: `https://fdjh.org`, `https://rnph.org`.
- Google Search Console (owner's account) for indexing status.
