import type { Lang } from "@/lib/i18n";

// Option lists of the quote form, shared by the form (labels) and the
// server action (allowed values). The values are stable keys: they reach
// the notification email, never the page, so labels can change freely.

// Honeypot field name: hidden from people (off-screen, not focusable),
// filled by bots. Lives here because a "use server" file may only export
// async functions.
export const HONEYPOT_FIELD = "bly_check";

type Option<V extends string> = { value: V; label: Record<Lang, string> };

export const NEEDS = [
  { value: "website", label: { fr: "Site web", en: "Website" } },
  {
    value: "app",
    label: { fr: "Application web ou mobile", en: "Web or mobile app" },
  },
  {
    value: "data",
    label: {
      fr: "Tableau de bord et analyse de données",
      en: "Dashboard and data analysis",
    },
  },
  {
    value: "public",
    label: {
      fr: "Digitalisation de services publics",
      en: "Public-service digitisation",
    },
  },
  {
    value: "health",
    label: { fr: "Solution pour la santé", en: "Healthcare solution" },
  },
  {
    value: "automation",
    label: {
      fr: "Automatisation de documents et de données",
      en: "Document and data automation",
    },
  },
  { value: "other", label: { fr: "Autre", en: "Other" } },
] as const satisfies readonly Option<string>[];

export const TIMELINES = [
  { value: "asap", label: { fr: "Dès que possible", en: "As soon as possible" } },
  { value: "1m", label: { fr: "Sous 1 mois", en: "Within 1 month" } },
  { value: "1-3m", label: { fr: "1 à 3 mois", en: "1 to 3 months" } },
  { value: "3m+", label: { fr: "Plus de 3 mois", en: "More than 3 months" } },
  { value: "flexible", label: { fr: "Flexible", en: "Flexible" } },
] as const satisfies readonly Option<string>[];

// Budget brackets in USD (owner, 2026-12-23). `min`/`max` are USD bounds;
// null means open-ended.
export const BUDGETS = [
  { value: "lt1k", min: null, max: 1_000 },
  { value: "1k-5k", min: 1_000, max: 5_000 },
  { value: "5k-15k", min: 5_000, max: 15_000 },
  { value: "15k-50k", min: 15_000, max: 50_000 },
  { value: "gt50k", min: 50_000, max: null },
  { value: "tbd", min: null, max: null },
] as const;

export const CURRENCIES = ["USD", "EUR", "DJF"] as const;
export type Currency = (typeof CURRENCIES)[number];

// USD to currency. DJF is pegged to the USD at 177.721 (exact). EUR is a
// fixed approximation (EUR/USD about 1.07, checked 2026-12-23), so its
// labels carry "≈"; the email always reports the USD bracket.
const RATE: Record<Currency, number> = { USD: 1, EUR: 0.93, DJF: 177.721 };
const SIG_DIGITS: Record<Currency, number> = { USD: 4, EUR: 2, DJF: 3 };

export const NEED_VALUES = NEEDS.map((o) => o.value) as [
  (typeof NEEDS)[number]["value"],
  ...(typeof NEEDS)[number]["value"][],
];
export const TIMELINE_VALUES = TIMELINES.map((o) => o.value) as [
  (typeof TIMELINES)[number]["value"],
  ...(typeof TIMELINES)[number]["value"][],
];
export const BUDGET_VALUES = BUDGETS.map((o) => o.value) as [
  (typeof BUDGETS)[number]["value"],
  ...(typeof BUDGETS)[number]["value"][],
];

function round(n: number, digits: number) {
  const p = 10 ** (Math.floor(Math.log10(n)) + 1 - digits);
  return Math.round(n / p) * p;
}

// Hand-rolled grouping rather than Intl: Node and browsers disagree on the
// French group separator, which would cause a hydration mismatch.
function group(n: number, lang: Lang) {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, lang === "fr" ? "\u00a0" : ",");
}

// `bare` drops a trailing unit, so a range reads "1 000 à 5 000 $" rather
// than "1 000 $ à 5 000 $". A leading symbol ("$1,000") always stays.
function amount(usd: number, currency: Currency, lang: Lang, bare = false) {
  const n = group(round(usd * RATE[currency], SIG_DIGITS[currency]), lang);
  const unit =
    currency === "DJF" ? (lang === "fr" ? "FDJ" : "DJF") : currency === "USD" ? "$" : "€";
  if (currency !== "DJF" && lang === "en") return `${unit}${n}`;
  return bare ? n : `${n}\u00a0${unit}`;
}

export function budgetLabel(
  value: (typeof BUDGETS)[number]["value"],
  currency: Currency,
  lang: Lang,
) {
  const { min, max }: { min: number | null; max: number | null } =
    BUDGETS.find((o) => o.value === value)!;
  const fr = lang === "fr";
  const fmt = (usd: number, bare = false) => amount(usd, currency, lang, bare);
  let text: string;
  if (min !== null && max !== null) text = `${fmt(min, true)} ${fr ? "à" : "to"} ${fmt(max)}`;
  else if (max !== null) text = `${fr ? "Moins de" : "Under"} ${fmt(max)}`;
  else if (min !== null) text = `${fr ? "Plus de" : "Over"} ${fmt(min)}`;
  else return fr ? "À définir" : "To be defined";
  return currency === "USD" ? text : `≈ ${text}`;
}

export function optionLabel(
  list: readonly Option<string>[],
  value: string,
  lang: Lang,
) {
  return list.find((o) => o.value === value)?.label[lang] ?? value;
}
