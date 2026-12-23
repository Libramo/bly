"use server";

import { Resend } from "resend";
import { z } from "zod";
import {
  BUDGET_VALUES,
  CURRENCIES,
  HONEYPOT_FIELD,
  NEED_VALUES,
  NEEDS,
  TIMELINE_VALUES,
  TIMELINES,
  budgetLabel,
  optionLabel,
} from "@/lib/quote-options";

const optionalText = (max: number) => z.string().trim().max(max);

const schema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.email().max(200),
  company: optionalText(120),
  phone: optionalText(30).regex(/^$|^[+0-9 ().-]{6,30}$/),
  need: z.enum(NEED_VALUES),
  subject: optionalText(150),
  budget: z.enum(BUDGET_VALUES),
  currency: z.enum(CURRENCIES),
  timeline: z.enum(TIMELINE_VALUES),
  message: z.string().trim().min(10).max(5000),
});

const FIELDS = [
  "name",
  "email",
  "company",
  "phone",
  "need",
  "subject",
  "budget",
  "currency",
  "timeline",
  "message",
] as const;

export type ContactField = (typeof FIELDS)[number];

// Errors are field names only: the form shows the message in the page's
// language. `values` lets the form refill itself after a failed submit
// (React resets uncontrolled forms once the action returns).
export type ContactFormState = {
  status: "idle" | "success" | "error";
  errors?: Partial<Record<ContactField, true>>;
  values?: Partial<Record<ContactField, string>>;
  // Changes on every rejected submit; the form uses it as its React key.
  at?: number;
};

const resend = new Resend(process.env.RESEND_API_KEY);

const TO_EMAIL = process.env.CONTACT_TO_EMAIL!;
const FROM_EMAIL = process.env.CONTACT_FROM_EMAIL!;

// Rate limit: a Vercel firewall rule matches this action by name
// ("actions/contact.ts#submitContact", context/security.md A04). Renaming
// the file or the function silently disables it: update the rule too.
export async function submitContact(
  _prev: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  // A filled honeypot gets the normal success answer, so a bot learns
  // nothing, and no email is sent.
  if (String(formData.get(HONEYPOT_FIELD) ?? "") !== "") {
    return { status: "success" };
  }

  const values = Object.fromEntries(
    FIELDS.map((f) => [f, String(formData.get(f) ?? "")]),
  ) as Record<ContactField, string>;

  const parsed = schema.safeParse(values);

  if (!parsed.success) {
    const errors: Partial<Record<ContactField, true>> = {};
    for (const issue of parsed.error.issues) {
      errors[issue.path[0] as ContactField] = true;
    }
    return { status: "error", errors, values, at: Date.now() };
  }

  const data = parsed.data;

  try {
    const { error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: TO_EMAIL,
      replyTo: data.email,
      subject: `Quote request from ${data.name}: ${optionLabel(NEEDS, data.need, "en")}`,
      html: notificationHtml(data),
    });
    if (error) throw new Error(error.name);
    return { status: "success" };
  } catch (err) {
    // The error only, never the form fields (context/security.md).
    console.error("[contact action]", err instanceof Error ? err.message : "unknown error");
    return { status: "error", values, at: Date.now() };
  }
}

/* Email template */

function notificationHtml(d: z.infer<typeof schema>) {
  const budget =
    budgetLabel(d.budget, "USD", "en") +
    (d.currency === "USD" || d.budget === "tbd"
      ? ""
      : ` (visitor viewed the brackets in ${d.currency})`);

  const rows: [string, string][] = [
    ["Name", d.name],
    ["Email", d.email],
    ["Company", d.company],
    ["Phone", d.phone],
    ["Need", optionLabel(NEEDS, d.need, "en")],
    ["Subject", d.subject],
    ["Budget", budget],
    ["Timeline", optionLabel(TIMELINES, d.timeline, "en")],
  ];

  const rowHtml = rows
    .filter(([, v]) => v !== "")
    .map(
      ([k, v]) => `<tr>
                <td style="padding:6px 16px 6px 0;font-size:10px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#777;vertical-align:top;white-space:nowrap;">${k}</td>
                <td style="padding:6px 0;font-size:14px;color:#ddd8ce;">${escHtml(v)}</td>
              </tr>`,
    )
    .join("");

  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:0;background:#0b0b0b;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0b0b0b;padding:40px 20px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#111;border:1px solid #1e1e1e;border-radius:6px;overflow:hidden;">
        <tr>
          <td style="padding:32px 36px 24px;border-bottom:1px solid #1e1e1e;">
            <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#4f72ff;">Bly Analytics, quote request</p>
            <h1 style="margin:8px 0 0;font-size:22px;font-weight:400;color:#ddd8ce;letter-spacing:-0.02em;">New request from ${escHtml(d.name)}</h1>
          </td>
        </tr>
        <tr>
          <td style="padding:24px 36px;">
            <table cellpadding="0" cellspacing="0">${rowHtml}</table>
          </td>
        </tr>
        <tr>
          <td style="padding:20px 36px 28px;border-top:1px solid #1e1e1e;">
            <p style="margin:0 0 10px;font-size:10px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#777;">Project description</p>
            <p style="margin:0;font-size:14px;color:#aaa;line-height:1.8;white-space:pre-wrap;">${escHtml(d.message)}</p>
          </td>
        </tr>
        <tr>
          <td style="padding:20px 36px;border-top:1px solid #1e1e1e;">
            <a href="mailto:${escHtml(d.email)}" style="display:inline-block;font-size:12px;font-weight:600;color:#4f72ff;text-decoration:none;border:1px solid #4f72ff;border-radius:4px;padding:8px 16px;">
              Reply to ${escHtml(d.name)}
            </a>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function escHtml(str: string) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
