/* Title Form Schema */
import { z } from "zod";

import { pricingV2 } from "@/store/tanstackStore/queries/admin";
import { isHttpsUrl } from "@/utils/streaming";

const person = z.object({
  name: z.string().trim().min(1, "Add a name or remove the row."),
  role: z.string().trim().max(60),
});

export const titleSchema = z
  .object({
    title: z.string().trim().min(1, "Give the title a name.").max(120, "Keep it under 120 characters."),
    type: z.string().min(1, "Choose a type."),
    synopsis: z.string().trim().max(200, "The synopsis shows on cards; keep it under 200 characters."),
    description: z.string().trim().max(5000),
    categoryIds: z.array(z.string()),
    language: z.string(),
    ageRating: z.string(),
    advisories: z.array(z.string()).max(10),
    releaseYear: z.coerce.number().int().min(1950, "Check the year.").max(2100, "Check the year."),
    poster: z.string(),
    backdrop: z.string(),
    cast: z.array(person),
    crew: z.array(person),
    access: z.object({
      tier: z.enum(["free", "subscription", "ppv"]),
      priceUGX: z.coerce.number().int().min(0),
      // A premiere announcement and an outside ticket page; only sent when pricingV2 is on.
      premiereAt: z.string().nullable().optional(),
      ticketUrl: z.string().trim().max(500, "Keep the link under 500 characters.").optional(),
    }),
    publishStatus: z.enum(["draft", "scheduled", "published", "archived"]),
    releaseAt: z.string().nullable(),
    featured: z.boolean(),
  })
  .refine((v) => v.access.tier !== "ppv" || v.access.priceUGX >= 500, {
    path: ["access", "priceUGX"],
    message: "Pay-per-view needs a fee of at least UGX 500.",
  })
  .refine((v) => v.access.tier !== "ppv" || !v.access.ticketUrl || isHttpsUrl(v.access.ticketUrl), {
    path: ["access", "ticketUrl"],
    message: "Use a full link that starts with https://",
  })
  .refine((v) => v.publishStatus !== "scheduled" || (v.releaseAt && new Date(v.releaseAt) > new Date()), {
    path: ["releaseAt"],
    message: "Pick a release time in the future.",
  });

/** Form values from a stored title; datetime-local wants local time, no zone. */
export function toFormValues(title) {
  const local = title.releaseAt ? toLocalInput(title.releaseAt) : null;
  return {
    title: title.title ?? "",
    type: title.type ?? "film",
    synopsis: title.synopsis ?? "",
    description: title.description ?? "",
    categoryIds: title.categoryIds ?? [],
    language: title.language ?? "English",
    ageRating: title.ageRating ?? "PG",
    advisories: title.advisories ?? [],
    releaseYear: title.releaseYear ?? new Date().getFullYear(),
    poster: title.poster ?? "",
    backdrop: title.backdrop ?? "",
    cast: title.cast ?? [],
    crew: title.crew ?? [],
    access: {
      tier: title.access?.tier ?? (pricingV2 ? "ppv" : "subscription"),
      priceUGX: title.access?.priceUGX ?? 0,
      premiereAt: title.access?.premiereAt ? toLocalInput(title.access.premiereAt) : "",
      ticketUrl: title.access?.ticketUrl ?? "",
    },
    publishStatus: title.publishStatus ?? "draft",
    releaseAt: local,
    featured: Boolean(title.featured),
  };
}

/** Back to the stored shape: ISO release time, price only for pay-per-view. */
export function fromFormValues(values) {
  const releaseAt =
    values.publishStatus === "published" && !values.releaseAt
      ? new Date().toISOString()
      : values.releaseAt
        ? new Date(values.releaseAt).toISOString()
        : null;
  return {
    ...values,
    access: accessOut(values.access),
    releaseAt,
  };
}

/**
 * `priceUGX` is the fee and is always sent. The premiere date and ticket link
 * go only when pricingV2 is on (the server stores them); against an API
 * without them nothing new is sent, so a date can never be silently dropped.
 * An empty value is sent as null, which clears it.
 */
function accessOut(a) {
  if (a.tier !== "ppv") return { tier: a.tier, priceUGX: 0 };
  if (!pricingV2) return { tier: a.tier, priceUGX: a.priceUGX };
  return {
    tier: a.tier,
    priceUGX: a.priceUGX,
    premiereAt: a.premiereAt ? new Date(a.premiereAt).toISOString() : null,
    ticketUrl: a.ticketUrl?.trim() || null,
  };
}

function toLocalInput(iso) {
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
