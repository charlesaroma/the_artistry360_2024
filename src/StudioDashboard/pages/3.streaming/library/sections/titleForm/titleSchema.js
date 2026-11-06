/* Title Form Schema */
import { z } from "zod";

import { pricingV2 } from "@/store/tanstackStore/queries/admin";
import { getPpvDefaults } from "@/StudioDashboard/lib/ppvDefaults";
import { ppvStage } from "@/utils/streaming";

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
      // Pay-per-view only, with pricingV2: price stages after a premiere, or one fixed price. Form only, never sent.
      pricing: z.enum(["premiere", "fixed"]).optional(),
      // Pay-per-view price stages (premiere pricing). Only used when pricingV2 is on.
      ppv: z
        .object({
          premiereAt: z.string(),
          earlyUGX: z.coerce.number().int().min(0),
          premiereUGX: z.coerce.number().int().min(0),
          standardUGX: z.coerce.number().int().min(0),
          premiereDays: z.coerce.number().int(),
        })
        .optional(),
    }),
    publishStatus: z.enum(["draft", "scheduled", "published", "archived"]),
    releaseAt: z.string().nullable(),
    featured: z.boolean(),
  })
  .refine((v) => v.access.tier !== "ppv" || (pricingV2 && v.access.pricing === "premiere") || v.access.priceUGX >= 500, {
    path: ["access", "priceUGX"],
    message: "Pay-per-view needs a price of at least UGX 500.",
  })
  .superRefine((v, ctx) => {
    if (v.access.tier !== "ppv" || !pricingV2 || v.access.pricing !== "premiere") return;
    const s = v.access.ppv;
    const bad = (key, message) => ctx.addIssue({ code: "custom", path: ["access", "ppv", key], message });
    if (!s?.premiereAt || Number.isNaN(new Date(s.premiereAt).getTime())) return bad("premiereAt", "Pick the premiere date and time.");
    if (s.standardUGX < 500) bad("standardUGX", "At least UGX 500.");
    if (s.premiereUGX < s.standardUGX) bad("premiereUGX", "Not below the standard price.");
    if (s.earlyUGX < s.premiereUGX) bad("earlyUGX", "Not below the premiere price.");
    if (s.premiereDays < 1 || s.premiereDays > 90) bad("premiereDays", "1 to 90 days.");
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
      // A pay-per-view film saved without a schedule has one price; anything else starts on premiere pricing.
      pricing: title.access?.tier === "ppv" && !title.access?.ppv ? "fixed" : "premiere",
      // A title with no schedule yet starts from the Studio's defaults; the date is the editor's to pick.
      ppv: pricingV2
        ? { ...getPpvDefaults(), ...(title.access?.ppv ?? {}), premiereAt: title.access?.ppv?.premiereAt ? toLocalInput(title.access.ppv.premiereAt) : "" }
        : undefined,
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
 * With premiere pricing, `priceUGX` is the price right now and `ppv` the
 * schedule. Against an API without it (pricingV2 off) nothing new is sent:
 * the single price, as before.
 */
function accessOut(a) {
  if (a.tier !== "ppv") return { tier: a.tier, priceUGX: 0 };
  if (!pricingV2 || !a.ppv) return { tier: a.tier, priceUGX: a.priceUGX };
  // Fixed price: one price, and any schedule the film had is taken off.
  if (a.pricing === "fixed") return { tier: a.tier, priceUGX: a.priceUGX, ppv: null };
  const ppv = { ...a.ppv, premiereAt: new Date(a.ppv.premiereAt).toISOString() };
  return { tier: a.tier, priceUGX: ppvStage({ priceUGX: 0, ppv }).priceUGX, ppv };
}

function toLocalInput(iso) {
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
