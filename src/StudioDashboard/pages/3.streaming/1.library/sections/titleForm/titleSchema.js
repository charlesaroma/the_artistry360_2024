/* Title Form Schema */
import { z } from "zod";
import { optionalHttpsUrl } from "@/utils/links";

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
    trailerUrl: optionalHttpsUrl("Paste a full link, starting https://"),
    cast: z.array(person),
    crew: z.array(person),
    access: z.object({
      tier: z.enum(["free", "subscription", "ppv"]),
      priceUGX: z.coerce.number().int().min(0),
    }),
    publishStatus: z.enum(["draft", "scheduled", "published", "archived"]),
    releaseAt: z.string().nullable(),
    featured: z.boolean(),
  })
  .refine((v) => v.access.tier !== "ppv" || v.access.priceUGX >= 500, {
    path: ["access", "priceUGX"],
    message: "Pay-per-view needs a price of at least UGX 500.",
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
    trailerUrl: title.trailerUrl ?? "",
    cast: title.cast ?? [],
    crew: title.crew ?? [],
    access: { tier: title.access?.tier ?? "subscription", priceUGX: title.access?.priceUGX ?? 0 },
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
    access: { tier: values.access.tier, priceUGX: values.access.tier === "ppv" ? values.access.priceUGX : 0 },
    releaseAt,
  };
}

function toLocalInput(iso) {
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
