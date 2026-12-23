"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ArrowRight, Check, ChevronDown } from "lucide-react";
import { submitContact, type ContactFormState } from "@/actions/contact";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import {
  BUDGETS,
  CURRENCIES,
  HONEYPOT_FIELD,
  NEEDS,
  TIMELINES,
  budgetLabel,
  type Currency,
} from "@/lib/quote-options";

const C = {
  fr: {
    eyebrow: "Formulaire",
    title: "Demander un devis",
    replyTime: "Réponse sous 48 à 72 heures.",
    name: "Nom complet",
    namePh: "Votre nom",
    email: "Email",
    emailPh: "vous@entreprise.com",
    company: "Entreprise",
    companyPh: "Organisation ou institution",
    phone: "Téléphone",
    phonePh: "+253 …",
    need: "Type de besoin",
    subject: "Sujet",
    subjectPh: "Ex : application de gestion commerciale",
    budget: "Budget estimé",
    currency: "Devise",
    currencyName: { USD: "USD", EUR: "EUR", DJF: "FDJ" },
    timeline: "Délai souhaité",
    message: "Description du projet",
    messagePh:
      "Décrivez le besoin, les utilisateurs, les fonctionnalités attendues, les contraintes techniques ou les outils déjà en place.",
    required: "obligatoire",
    privacy:
      "Vos informations sont utilisées uniquement pour traiter votre demande.",
    submit: "Envoyer la demande",
    submitting: "Envoi…",
    errors: {
      name: "Indiquez votre nom.",
      email: "Indiquez une adresse email valide.",
      company: "120 caractères au maximum.",
      phone: "Numéro invalide (chiffres, espaces, +, - et parenthèses).",
      need: "Choisissez un type de besoin.",
      subject: "150 caractères au maximum.",
      budget: "Choisissez un budget.",
      currency: "Choisissez une devise.",
      timeline: "Choisissez un délai.",
      message: "Décrivez votre projet (10 caractères au minimum).",
    },
    errorGeneric:
      "L'envoi a échoué. Réessayez ou écrivez-nous directement à contact@blyanalytics.com.",
    successTitle: "Demande envoyée.",
    successSub: "Merci. Nous vous répondrons sous 48 à 72 heures.",
    sendAnother: "Envoyer une autre demande",
  },
  en: {
    eyebrow: "Form",
    title: "Request a quote",
    replyTime: "Reply within 48 to 72 hours.",
    name: "Full name",
    namePh: "Your name",
    email: "Email",
    emailPh: "you@company.com",
    company: "Company",
    companyPh: "Organisation or institution",
    phone: "Phone",
    phonePh: "+253 …",
    need: "Type of need",
    subject: "Subject",
    subjectPh: "E.g. a sales management app",
    budget: "Estimated budget",
    currency: "Currency",
    currencyName: { USD: "USD", EUR: "EUR", DJF: "DJF" },
    timeline: "Desired timeline",
    message: "Project description",
    messagePh:
      "Describe the need, the users, the features you expect, technical constraints or the tools already in place.",
    required: "required",
    privacy: "Your information is used only to handle your request.",
    submit: "Send the request",
    submitting: "Sending…",
    errors: {
      name: "Enter your name.",
      email: "Enter a valid email address.",
      company: "120 characters at most.",
      phone: "Invalid number (digits, spaces, +, - and brackets).",
      need: "Choose a type of need.",
      subject: "150 characters at most.",
      budget: "Choose a budget.",
      currency: "Choose a currency.",
      timeline: "Choose a timeline.",
      message: "Describe your project (at least 10 characters).",
    },
    errorGeneric:
      "Sending failed. Try again or email us directly at contact@blyanalytics.com.",
    successTitle: "Request sent.",
    successSub: "Thank you. We will reply within 48 to 72 hours.",
    sendAnother: "Send another request",
  },
};

const initialState: ContactFormState = { status: "idle" };

const control =
  "w-full min-h-11 rounded-sm border border-(--field-border) bg-(--surface) px-3.5 text-base text-(--fg) font-sans placeholder:text-(--muted) outline-none transition-colors duration-200 focus:border-(--accent) focus:ring-1 focus:ring-(--accent) aria-invalid:border-(--danger)";

type FieldProps = {
  id: string;
  label: string;
  required?: boolean;
  requiredText: string;
  error?: string;
  aside?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
};

function Field({
  id,
  label,
  required,
  requiredText,
  error,
  aside,
  className,
  children,
}: FieldProps) {
  return (
    <div className={className}>
      <div className="flex items-center justify-between gap-3 mb-2">
        <label htmlFor={id} className="text-sm font-bold text-(--fg)">
          {label}
          {required && (
            <>
              <span aria-hidden="true" className="text-(--danger) ml-1">
                *
              </span>
              <span className="sr-only"> ({requiredText})</span>
            </>
          )}
        </label>
        {aside}
      </div>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-[13px] text-(--danger) mt-1.5">
          {error}
        </p>
      )}
    </div>
  );
}

function Select({
  id,
  name,
  defaultValue,
  invalid,
  children,
}: {
  id: string;
  name: string;
  defaultValue: string;
  invalid: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      <select
        id={id}
        name={name}
        defaultValue={defaultValue}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${id}-error` : undefined}
        className={cn(control, "appearance-none pr-10 cursor-pointer")}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 size-4 text-(--muted)"
      />
    </div>
  );
}

export function ContactForm({ lang = "fr" }: { lang?: Lang }) {
  const t = C[lang];
  const reduceMotion = useReducedMotion();
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState(submitContact, initialState);
  const [currency, setCurrency] = useState<Currency>("USD");

  const v = state.values ?? {};
  const err = (f: keyof typeof t.errors) =>
    state.errors?.[f] ? t.errors[f] : undefined;
  const invalidProps = (f: keyof typeof t.errors, id: string) =>
    state.errors?.[f]
      ? { "aria-invalid": true, "aria-describedby": `${id}-error` }
      : {};

  // After a rejected submit, move focus to the first invalid field.
  useEffect(() => {
    if (state.errors) {
      formRef.current
        ?.querySelector<HTMLElement>('[aria-invalid="true"]')
        ?.focus();
    }
  }, [state]);

  const shared = { requiredText: t.required };

  return (
    <AnimatePresence mode="wait">
      {state.status === "success" ? (
        <motion.div
          key="success"
          role="status"
          initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="text-center px-4 py-16 border border-(--border) bg-(--surface) rounded-sm"
        >
          <div className="size-12 rounded-full border border-(--accent) flex items-center justify-center mx-auto mb-6">
            <Check aria-hidden="true" className="size-5 text-(--accent)" />
          </div>
          <p className="font-serif text-[26px] tracking-[-0.025em] text-(--fg) mb-3">
            {t.successTitle}
          </p>
          <p className="text-[15px] text-(--muted) leading-[1.75] max-w-85 mx-auto mb-8">
            {t.successSub}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="min-h-11 text-[13px] text-(--accent) bg-transparent border border-(--accent) rounded-sm px-4 cursor-pointer"
          >
            {t.sendAnother}
          </button>
        </motion.div>
      ) : (
        <motion.div
          key="form"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="border border-(--border) bg-(--surface) rounded-sm"
        >
          {/* Header */}
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 px-6 sm:px-8 pt-7 pb-6 border-b border-(--border)">
            <div>
              <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-(--accent) mb-2">
                {t.eyebrow}
              </p>
              <h3 className="font-serif text-[clamp(24px,3vw,30px)] tracking-[-0.025em] text-(--fg) leading-[1.1]">
                {t.title}
              </h3>
            </div>
            <p className="text-[13px] font-bold text-(--muted)">{t.replyTime}</p>
          </div>

          {/* The key remounts the form after each rejected submit, so the
              fields refill from the returned values (React resets
              uncontrolled forms when the action settles). */}
          <form
            key={state.at ?? 0}
            ref={formRef}
            action={action}
            noValidate
            className="px-6 sm:px-8 pt-6"
          >
            {/* Honeypot: off-screen and out of the tab order. */}
            <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
              <label htmlFor={HONEYPOT_FIELD}>Leave this field empty</label>
              <input
                id={HONEYPOT_FIELD}
                name={HONEYPOT_FIELD}
                type="text"
                tabIndex={-1}
                autoComplete="off"
                defaultValue=""
              />
            </div>
            <input type="hidden" name="currency" value={currency} />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
              <Field id="q-name" label={t.name} required error={err("name")} {...shared}>
                <input
                  id="q-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={100}
                  placeholder={t.namePh}
                  defaultValue={v.name}
                  className={control}
                  {...invalidProps("name", "q-name")}
                />
              </Field>

              <Field id="q-email" label={t.email} required error={err("email")} {...shared}>
                <input
                  id="q-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={200}
                  placeholder={t.emailPh}
                  defaultValue={v.email}
                  className={control}
                  {...invalidProps("email", "q-email")}
                />
              </Field>

              <Field id="q-company" label={t.company} error={err("company")} {...shared}>
                <input
                  id="q-company"
                  name="company"
                  type="text"
                  autoComplete="organization"
                  maxLength={120}
                  placeholder={t.companyPh}
                  defaultValue={v.company}
                  className={control}
                  {...invalidProps("company", "q-company")}
                />
              </Field>

              <Field id="q-phone" label={t.phone} error={err("phone")} {...shared}>
                <input
                  id="q-phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={30}
                  placeholder={t.phonePh}
                  defaultValue={v.phone}
                  className={control}
                  {...invalidProps("phone", "q-phone")}
                />
              </Field>

              <Field id="q-need" label={t.need} required error={err("need")} {...shared}>
                <Select
                  id="q-need"
                  name="need"
                  defaultValue={v.need || NEEDS[0].value}
                  invalid={!!state.errors?.need}
                >
                  {NEEDS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label[lang]}
                    </option>
                  ))}
                </Select>
              </Field>

              <Field id="q-subject" label={t.subject} error={err("subject")} {...shared}>
                <input
                  id="q-subject"
                  name="subject"
                  type="text"
                  maxLength={150}
                  placeholder={t.subjectPh}
                  defaultValue={v.subject}
                  className={control}
                  {...invalidProps("subject", "q-subject")}
                />
              </Field>

              <Field
                id="q-budget"
                label={t.budget}
                error={err("budget")}
                {...shared}
                aside={
                  <div
                    role="group"
                    aria-label={t.currency}
                    className="flex border border-(--border) rounded-sm overflow-hidden"
                  >
                    {CURRENCIES.map((c) => (
                      <button
                        key={c}
                        type="button"
                        aria-pressed={currency === c}
                        onClick={() => setCurrency(c)}
                        className={cn(
                          // The ::before stretches the hit area to 44px tall.
                          "relative px-2 py-0.5 text-[11px] font-bold tracking-[0.06em] cursor-pointer transition-colors before:absolute before:inset-x-0 before:-inset-y-3 before:content-['']",
                          currency === c
                            ? "bg-(--accent) text-white"
                            : "text-(--muted) hover:text-(--fg)",
                        )}
                      >
                        {t.currencyName[c]}
                      </button>
                    ))}
                  </div>
                }
              >
                <Select
                  id="q-budget"
                  name="budget"
                  defaultValue={v.budget || "tbd"}
                  invalid={!!state.errors?.budget}
                >
                  {BUDGETS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {budgetLabel(o.value, currency, lang)}
                    </option>
                  ))}
                </Select>
              </Field>

              <Field id="q-timeline" label={t.timeline} error={err("timeline")} {...shared}>
                <Select
                  id="q-timeline"
                  name="timeline"
                  defaultValue={v.timeline || TIMELINES[0].value}
                  invalid={!!state.errors?.timeline}
                >
                  {TIMELINES.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label[lang]}
                    </option>
                  ))}
                </Select>
              </Field>

              <Field
                id="q-message"
                label={t.message}
                required
                error={err("message")}
                className="sm:col-span-2"
                {...shared}
              >
                <textarea
                  id="q-message"
                  name="message"
                  rows={6}
                  required
                  minLength={10}
                  maxLength={5000}
                  placeholder={t.messagePh}
                  defaultValue={v.message}
                  className={cn(control, "min-h-36 py-3 leading-[1.7] resize-y")}
                  {...invalidProps("message", "q-message")}
                />
              </Field>
            </div>

            {state.status === "error" && !state.errors && (
              <p role="alert" className="text-[14px] text-(--danger) leading-[1.6] mt-5">
                {t.errorGeneric}
              </p>
            )}

            {/* Footer */}
            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-4 mt-7 py-6 border-t border-(--border)">
              <p className="text-[13px] text-(--muted) leading-[1.6]">{t.privacy}</p>
              <button
                type="submit"
                disabled={pending}
                className={cn(
                  "min-h-11 shrink-0 inline-flex items-center justify-center gap-2 rounded-sm px-6 text-[14px] font-bold transition-opacity duration-200",
                  pending
                    ? "bg-(--surface-hover) text-(--muted) cursor-not-allowed"
                    : "bg-(--accent) text-white cursor-pointer hover:opacity-90",
                )}
              >
                {pending ? t.submitting : t.submit}
                {!pending && <ArrowRight aria-hidden="true" className="size-4" />}
              </button>
            </div>
          </form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
