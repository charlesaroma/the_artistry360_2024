/* Ticket Form Schema */
import { z } from "zod";

import { eventTicketCodes, ticketEndsAt } from "@/store/tanstackStore/queries/admin";
import { MAX_TICKETS_CEILING, MAX_TICKETS_PER_ORDER, NO_LIMIT, normalizeAccessCode, TICKET_CATEGORIES } from "@/utils/tickets";

const accessCode = z.object({
  id: z.string().optional(),
  code: z.string().trim().min(4, "At least 4 characters.").max(40, "Keep it under 40 characters."),
  label: z.string().trim().min(1, "Say who it is for.").max(60, "Keep it under 60 characters."),
  maxUses: z.coerce.number().int("Whole tickets only.").min(1, "At least 1.").max(1000, "Up to 1,000."),
  // Counted by the server; only read here so a limit cannot drop below what is used.
  used: z.number().optional(),
});

const type = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, "Name the ticket type.").max(80),
  priceUGX: z.coerce.number().int("Whole shillings only.").min(0, "Not below 0.").max(10_000_000, "That is too high."),
  seats: z.coerce.number().int("Whole numbers only.").min(1, "At least 1 ticket.").max(NO_LIMIT, "That is too many."),
  perk: z.string().trim().max(160, "Keep it under 160 characters."),
  onSaleFrom: z.string(),
  onSaleUntil: z.string(),
  sold: z.number().optional(),
  restricted: z.boolean().optional(),
  accessCodes: z.array(accessCode).optional(),
});

const question = z.object({
  id: z.string().optional(),
  label: z.string().trim().min(1, "Write the question.").max(80, "Keep it under 80 characters."),
  kind: z.enum(["text", "choice", "agree"]),
  // One choice per line in the form; stored as a list.
  optionsText: z.string(),
  required: z.boolean(),
});

/** The choices typed one per line (or separated by commas): trimmed, no blanks, no repeats. */
export const parseOptions = (text) => [...new Set(text.split(/[\n,]/).map((o) => o.trim()).filter(Boolean))];

export const ticketSchema = z
  .object({
    title: z.string().trim().min(1, "Give the event a title.").max(120, "Keep it under 120 characters."),
    category: z.string(),
    organizer: z.string().trim().max(80, "Keep it under 80 characters."),
    description: z.string().trim().min(1, "Say what the ticket is for.").max(3000, "Keep it under 3,000 characters."),
    image: z.string().min(1, "Add an image."),
    startsAt: z.string(),
    endsAt: z.string().optional(),
    venue: z.string().trim().max(200),
    status: z.enum(["Draft", "On sale", "Closed"]),
    types: z.array(type).min(1, "Add at least one ticket type."),
    questions: z.array(question).max(8, "Up to 8 questions."),
    maxPerOrder: z.coerce.number().int("Whole tickets only.").min(1, "At least 1.").max(MAX_TICKETS_CEILING, `Up to ${MAX_TICKETS_CEILING}.`),
    terms: z.string().trim().max(1000, "Keep it under 1,000 characters."),
  })
  .superRefine((v, ctx) => {
    // An end only makes sense after a start.
    if (v.endsAt && !v.startsAt) ctx.addIssue({ code: "custom", path: ["endsAt"], message: "Add the start first." });
    else if (v.endsAt && new Date(v.endsAt) <= new Date(v.startsAt)) ctx.addIssue({ code: "custom", path: ["endsAt"], message: "Must be after it starts." });
    const seen = new Set();
    const seenCodes = new Set();
    v.types.forEach((t, i) => {
      const key = t.name.trim().toLowerCase();
      if (seen.has(key)) ctx.addIssue({ code: "custom", path: ["types", i, "name"], message: "Two types share this name." });
      seen.add(key);
      if (t.onSaleFrom && t.onSaleUntil && new Date(t.onSaleUntil) <= new Date(t.onSaleFrom)) ctx.addIssue({ code: "custom", path: ["types", i, "onSaleUntil"], message: "Must be after it opens." });
      // Codes: each one different across the whole event, and a limit never below what is already used.
      if (t.restricted) {
        (t.accessCodes ?? []).forEach((c, k) => {
          const norm = normalizeAccessCode(c.code);
          if (seenCodes.has(norm)) ctx.addIssue({ code: "custom", path: ["types", i, "accessCodes", k, "code"], message: "Another code is the same." });
          seenCodes.add(norm);
          if (c.used && c.maxUses < c.used) ctx.addIssue({ code: "custom", path: ["types", i, "accessCodes", k, "maxUses"], message: `${c.used} already used: not below that.` });
        });
      }
      // Seats already sold cannot be taken back.
      if (t.sold && t.seats < t.sold) ctx.addIssue({ code: "custom", path: ["types", i, "seats"], message: `${t.sold} already sold: not below that.` });
    });
    v.questions.forEach((q, i) => {
      if (q.kind !== "choice") return;
      const options = parseOptions(q.optionsText);
      if (options.length < 2 || options.length > 10) ctx.addIssue({ code: "custom", path: ["questions", i, "optionsText"], message: "Give 2 to 10 choices, one per line." });
      else if (options.some((o) => o.length > 40)) ctx.addIssue({ code: "custom", path: ["questions", i, "optionsText"], message: "Keep each choice under 40 characters." });
    });
  });

const pad = (n) => String(n).padStart(2, "0");
const toLocalInput = (iso) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const emptyTicket = () => ({
  title: "",
  category: TICKET_CATEGORIES[0],
  organizer: "",
  description: "",
  image: "",
  startsAt: "",
  endsAt: "",
  venue: "",
  status: "Draft",
  questions: [],
  maxPerOrder: MAX_TICKETS_PER_ORDER,
  terms: "",
  types: [{ name: "Regular", priceUGX: 20000, seats: 100, perk: "", onSaleFrom: "", onSaleUntil: "", restricted: false, accessCodes: [] }],
});

export const toTicketForm = (e) => (e ? {
  title: e.title,
  category: e.category || "Other",
  organizer: e.organizer ?? "",
  description: e.description,
  image: e.image,
  startsAt: e.startsAt ? toLocalInput(e.startsAt) : "",
  endsAt: e.endsAt ? toLocalInput(e.endsAt) : "",
  venue: e.venue ?? "",
  status: e.status,
  questions: (e.questions ?? []).map((q) => ({ id: q.id, label: q.label, kind: q.kind ?? "text", optionsText: (q.options ?? []).join("\n"), required: q.required })),
  maxPerOrder: e.maxPerOrder || MAX_TICKETS_PER_ORDER,
  terms: e.terms ?? "",
  types: e.types.map((t) => ({ id: t.id, name: t.name, priceUGX: t.priceUGX, seats: t.seats, perk: t.perk ?? "", onSaleFrom: t.onSaleFrom ? toLocalInput(t.onSaleFrom) : "", onSaleUntil: t.onSaleUntil ? toLocalInput(t.onSaleUntil) : "", sold: t.sold ?? 0, restricted: Boolean(t.restricted), accessCodes: (t.accessCodes ?? []).map((c) => ({ id: c.id, code: c.code, label: c.label, maxUses: c.maxUses, used: c.used ?? 0 })) })),
} : emptyTicket());

const newId = (prefix) => `${prefix}_${Math.random().toString(36).slice(2, 8)}`;

/** Back to the stored shape: ISO dates, ids for new rows, choices as a list, no `sold` (the server counts it). */
export const fromTicketForm = (v) => ({
  title: v.title,
  category: v.category,
  organizer: v.organizer,
  description: v.description,
  image: v.image,
  startsAt: v.startsAt ? new Date(v.startsAt).toISOString() : null,
  // Only when the server has an end date; otherwise nothing new is sent.
  ...(ticketEndsAt ? { endsAt: v.endsAt ? new Date(v.endsAt).toISOString() : null } : {}),
  venue: v.venue,
  status: v.status,
  maxPerOrder: v.maxPerOrder,
  terms: v.terms,
  questions: v.questions.map((q) => ({
    id: q.id || newId("q"), label: q.label, kind: q.kind, required: q.required,
    ...(q.kind === "choice" ? { options: parseOptions(q.optionsText) } : {}),
  })),
  types: v.types.map((t) => ({
    id: t.id || newId("tt"), name: t.name, priceUGX: t.priceUGX, seats: t.seats, perk: t.perk,
    onSaleFrom: t.onSaleFrom ? new Date(t.onSaleFrom).toISOString() : null,
    onSaleUntil: t.onSaleUntil ? new Date(t.onSaleUntil).toISOString() : null,
    // Only when the server has restricted types; `used` is the server's count and is never sent back.
    ...(eventTicketCodes
      ? t.restricted
        ? { restricted: true, accessCodes: (t.accessCodes ?? []).map((c) => ({ id: c.id || newId("ac"), code: c.code.trim().toUpperCase(), label: c.label, maxUses: c.maxUses })) }
        : { restricted: false }
      : {}),
  })),
});

/** One-tap starting points for a new type: any event, any price. Rename and adjust freely. */
export const TYPE_PRESETS = [
  { label: "General", type: { name: "General admission", priceUGX: 30000, seats: 100, perk: "" } },
  { label: "VIP", type: { name: "VIP", priceUGX: 100000, seats: 20, perk: "Priority seating and extras" } },
  { label: "Early bird", type: { name: "Early bird", priceUGX: 20000, seats: 50, perk: "A lower price for the first buyers" } },
  { label: "Student", type: { name: "Student", priceUGX: 15000, seats: 30, perk: "Show a student ID at the door" } },
  { label: "Group", type: { name: "Group of 4", priceUGX: 100000, seats: 25, perk: "Admits four people on one ticket purchase" } },
  { label: "Free", type: { name: "Free entry", priceUGX: 0, seats: 50, perk: "" } },
];

/**
 * Starting questions an organiser may want; each is editable once added. `agree` ones are offered only when the
 * server accepts the "tick to agree" kind (`ticketAgreeQuestions`).
 */
export const QUESTION_PRESETS = [
  { label: "Parent consent", agree: true, question: { label: "I have my parent or guardian's consent to attend", kind: "agree", optionsText: "", required: true } },
  { label: "Organisation", question: { label: "Organisation or company", kind: "text", optionsText: "", required: false } },
  { label: "Dietary needs", question: { label: "Dietary requirements", kind: "choice", optionsText: "None\nVegetarian\nHalal\nOther", required: false } },
  { label: "Accessibility", question: { label: "Do you need step-free access?", kind: "choice", optionsText: "No\nYes", required: false } },
  { label: "How did you hear", question: { label: "How did you hear about us?", kind: "choice", optionsText: "Social media\nA friend\nRadio or TV\nOther", required: false } },
];
