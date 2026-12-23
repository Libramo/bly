# UI Context

> Every screen lives in `app/[locale]/` and `components/`. The visual
> identity is Bly's own: warm and editorial (off-white paper in light mode,
> near-black in dark mode) with a single blue accent. The same tokens are
> reused for printed collateral (`context/business-card.md`).

## Theme and colors

- Light and dark via a `dark` class on `<html>` (`next-themes`,
  `attribute="class"`, default `system`). `next-themes` injects its own
  no-flash script. `ThemeProvider` (`components/theme-provider.tsx`) is
  mounted once, in `app/[locale]/layout.tsx`. `ThemeToggle` is a pill with
  a sliding thumb and a crescent/sun icon swap.
- Every colour is a CSS custom property in `app/globals.css` (`:root` for
  light, `.dark` for dark); components use the variables, never hex.

| Role | Variable | Light | Dark |
| --- | --- | --- | --- |
| Page background | `--bg` | `#f9f8f6` | `#0b0b0b` |
| Primary text | `--fg` | `#1a1a1a` | `#ddd8ce` |
| Muted text | `--muted` | `#666` | `#777` |
| Muted text (dimmer) | `--muted-2` | `#999` | `#444` |
| Border | `--border` | `#e4e2dc` | `#1e1e1e` |
| Surface | `--surface` | `#ffffff` | `#111111` |
| Surface hover | `--surface-hover` | `#f2f0eb` | `#161616` |
| Accent | `--accent` | `#4059e5` | `#4f72ff` |
| Accent (subtle bg) | `--accent-subtle` | `#e8ecff` | `#131825` |
| Nav bg (scrolled) | `--nav-bg-scrolled` | `rgba(249,248,246,.92)` | `rgba(11,11,11,.92)` |
| Toggle track | `--toggle-track` | `#e4e2dc` | `#222` |
| Toggle active | `--toggle-active` | `#1a1a1a` | `#ddd8ce` |
| Toggle thumb | `--toggle-thumb` | `#ffffff` | `#0b0b0b` |
| Toggle icon | `--toggle-icon` | `#1a1a1a` | `#ddd8ce` |
| Form control border | `--field-border` | `#949089` | `#666666` |
| Error text and border | `--danger` | `#c0392b` | `#ff6b6b` |

- Contrast: `--muted-2` (`#999` on `#f9f8f6`, `#444` on `#0b0b0b`) is below
  WCAG AA for text; use it only for decoration or large text. Check the
  ratio before using any token for small text.
- `--border` is for hairlines and cards, too faint for form controls:
  inputs and selects use `--field-border` (3:1 against `--surface`, WCAG
  1.4.11). `--danger` is at least 5:1 on `--surface` in both themes.

## Typography

| Role | Font | Variable |
| --- | --- | --- |
| Body | DM Sans (400 to 700) | `--font-sans` |
| Headings | DM Serif Display (400) | `--font-serif` |

Loaded with `next/font/google` in `app/[locale]/layout.tsx`: the files are
downloaded at build time and served from the site, with no runtime call to
Google.

## Border radius

Sharp and minimal, not a rounded design language.

| Context | Class |
| --- | --- |
| Small inline elements | `rounded-[1px]` |
| Chips, small controls | `rounded-sm`, `rounded-[3px]` |
| Square-edged elements | `rounded-none` |

## Components

- Mostly hand-rolled. shadcn/ui is configured (`components.json`, style
  `radix-nova`, base colour `neutral`, icons `lucide`) with one generated
  primitive, `components/ui/button.tsx`. Need a new primitive: use the
  shadcn CLI (`pnpm dlx shadcn add …`), don't hand-write it in `ui/`.
- Icons: prefer `lucide-react` for new icons (some existing ones are
  inline SVGs).

## Page layout

- **Navbar**: fixed and transparent; gains blur, `--nav-bg-scrolled` and
  a border on scroll. Animated active underline (`layoutId="nav-underline"`).
  Phone: hamburger opening a slide-down drawer with staggered links.
- **Work cards (homepage)**: expandable, one open at a time. Collapsed:
  tag, title, one-liner. Expanded: stat, description, case-study link,
  live-site link, and client, stack or live status when present. Ends with
  "Voir toutes nos réalisations →".
- **Réalisations grid (`/work`)**: two-column hairline grid; each card has
  a framed screenshot (or the stat on an `--accent-subtle` panel), tag,
  title, one-liner, a stretched link to the case study and a separate
  live-site link.
- **Live preview hover card**: on links to live products (hero "Livré
  pour" line, "Voir le site en ligne ↗"), a 280px screenshot in a minimal
  browser frame fades in after 250ms; fine pointers only, never on touch.
- **Quote form** (`/` and `/contact`, `ContactSection`): the section
  heading and the direct email sit above a full-width card ("Formulaire /
  Demander un devis", reply time on the right), a two-column field grid
  that stacks on phones, and a footer with the privacy line and the
  submit button. Labels above fields, required fields marked `*` plus a
  screen-reader "(obligatoire)". The budget field has a USD / EUR / FDJ
  toggle that relabels the brackets (`lib/quote-options.ts`). Errors are
  localized in the form and focus moves to the first invalid field.
- **Service cards**: 1px grid gap over a `var(--border)` background,
  giving hairline dividers.
- **Entrances**: `FadeUp` on scroll for every major section.
- **Magnetic links**: `MagLink` / `MagneticButton` pull towards the cursor
  (`useMotionValue` + `useSpring`).

## Language

- UI copy: French (default) and English, every string in both, in the
  component's `C` object. Never one language inside the other's page.
- No em dash in new or edited copy (owner rule); older copy still has
  some (tracker, Next Up).
- No right-to-left need.

## Accessibility

What exists: the language toggle is a real link; the menu, scroll-to-top
and theme-toggle icon buttons have `aria-label`s (English only, even on
French pages: a gap); the preview card is `aria-hidden`. Rules for new or
touched screens (older screens don't meet all of them yet: tracked in
Next Up):

- One `<main>` per page (only `/work` has one today), and a skip link to
  it as the first focusable element.
- A card is one link: the heading's link stretches over the card (the
  `/work` grid already does this).
- Icons `aria-hidden`; every list section has a heading.
- Movement only under `motion-safe` (or `useReducedMotion` for
  `motion/react`): entrances and magnetic effects don't check it yet.
- Targets at least 44 px, inputs at 16 px text (no zoom on phones).
- Status in words, colour only as a second cue.

## Content conventions

- Never invent client facts or figures: case-study copy comes from the
  client's live site or the owner. A figure that can change (e.g. LexDj's
  indexed-text count) is re-checked against its source before release.
- Never state the team's headcount; the site says "petite équipe /
  small team".
- Clients are named only when the project is public (`client` + `url` in
  `lib/projects.ts`). Bly's own products are labelled "Initiative Bly ·
  intérêt public".
