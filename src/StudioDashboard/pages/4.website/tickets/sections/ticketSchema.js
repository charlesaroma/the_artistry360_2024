/* Ticket Form Schema */
import { z } from "zod";

const type = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, "Name the ticket type.").max(80),
  priceUGX: z.coerce.number().int("Whole shillings only.").min(0, "Not below 0.").max(10_000_000, "That is too high."),
  seats: z.coerce.number().int("Whole seats only.").min(1, "At least 1 seat.").max(100_000),
  perk: z.string().trim().max(160, "Keep it under 160 characters."),
  onSaleFrom: z.string(),
  onSaleUntil: z.string(),
  sold: z.number().optional(),
});

const question = z.object({
  id: z.string().optional(),
  label: z.string().trim().min(1, "Write the question.").max(80, "Keep it under 80 characters."),
  required: z.boolean(),
});

export const ticketSchema = z
  .object({
    title: z.string().trim().min(1, "Give the ticket a title.").max(120, "Keep it under 120 characters."),
    description: z.string().trim().min(1, "Say what the ticket is for.").max(3000, "Keep it under 3,000 characters."),
    image: z.string().min(1, "Add an image."),
    startsAt: z.string(),
    venue: z.string().trim().max(200),
    organizer: z.string().trim().max(80, "Keep it under 80 characters."),
    status: z.enum(["Draft", "On sale", "Closed"]),
    types: z.array(type).min(1, "Add at least one ticket type."),
    questions: z.array(question).max(5, "Up to 5 questions."),
  })
  .superRefine((v, ctx) => {
    const seen = new Set();
    v.types.forEach((t, i) => {
      const key = t.name.trim().toLowerCase();
      if (seen.has(key)) ctx.addIssue({ code: "custom", path: ["types", i, "name"], message: "Two types share this name." });
      seen.add(key);
      if (t.onSaleFrom && t.onSaleUntil && new Date(t.onSaleUntil) <= new Date(t.onSaleFrom)) ctx.addIssue({ code: "custom", path: ["types", i, "onSaleUntil"], message: "Must be after it opens." });
      // Seats already sold cannot be taken back.
      if (t.sold && t.seats < t.sold) ctx.addIssue({ code: "custom", path: ["types", i, "seats"], message: `${t.sold} already sold: seats cannot go below that.` });
    });
  });

const pad = (n) => String(n).padStart(2, "0");
const toLocalInput = (iso) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const emptyTicket = () => ({
  title: "",
  description: "",
  image: "",
  startsAt: "",
  venue: "",
  organizer: "",
  status: "Draft",
  questions: [],
  types: [{ name: "Regular", priceUGX: 20000, seats: 100, perk: "", onSaleFrom: "", onSaleUntil: "" }],
});

export const toTicketForm = (e) => (e ? {
  title: e.title,
  description: e.description,
  image: e.image,
  startsAt: e.startsAt ? toLocalInput(e.startsAt) : "",
  venue: e.venue ?? "",
  organizer: e.organizer ?? "",
  status: e.status,
  questions: (e.questions ?? []).map((q) => ({ id: q.id, label: q.label, required: q.required })),
  types: e.types.map((t) => ({ id: t.id, name: t.name, priceUGX: t.priceUGX, seats: t.seats, perk: t.perk ?? "", onSaleFrom: t.onSaleFrom ? toLocalInput(t.onSaleFrom) : "", onSaleUntil: t.onSaleUntil ? toLocalInput(t.onSaleUntil) : "", sold: t.sold ?? 0 })),
} : emptyTicket());

const newTypeId = () => `tt_${Math.random().toString(36).slice(2, 8)}`;

/** Back to the stored shape: ISO date, ids for new types, no `sold` (the server counts it). */
export const fromTicketForm = (v) => ({
  title: v.title,
  description: v.description,
  image: v.image,
  startsAt: v.startsAt ? new Date(v.startsAt).toISOString() : null,
  venue: v.venue,
  organizer: v.organizer,
  status: v.status,
  questions: v.questions.map((q) => ({ id: q.id || `q_${Math.random().toString(36).slice(2, 8)}`, label: q.label, required: q.required })),
  types: v.types.map((t) => ({
    id: t.id || newTypeId(), name: t.name, priceUGX: t.priceUGX, seats: t.seats, perk: t.perk,
    onSaleFrom: t.onSaleFrom ? new Date(t.onSaleFrom).toISOString() : null,
    onSaleUntil: t.onSaleUntil ? new Date(t.onSaleUntil).toISOString() : null,
  })),
});

/** One-tap starting points for a new type: name, price, seats and a perk to edit. */
export const TYPE_PRESETS = [
  { label: "Regular", type: { name: "Regular", priceUGX: 30000, seats: 100, perk: "" } },
  { label: "VIP", type: { name: "VIP", priceUGX: 100000, seats: 20, perk: "Front rows and a meet-and-greet" } },
  { label: "Early bird", type: { name: "Early bird", priceUGX: 20000, seats: 50, perk: "A lower price for the first buyers" } },
  { label: "Student", type: { name: "Student", priceUGX: 15000, seats: 30, perk: "Show a student ID at the door" } },
  { label: "Free entry", type: { name: "Free entry", priceUGX: 0, seats: 50, perk: "" } },
];
