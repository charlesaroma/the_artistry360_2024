/* Talent Schema */
import { z } from "zod";

import { isHttpsUrl } from "@/utils/links";
import { AVAILABILITY, EXPERIENCE } from "@/utils/talent";
import { MAX_TALENT_PHOTOS, talentPhotos } from "@/store/tanstackStore/queries/admin";

// A photo is an upload (kept as a downscaled data URL in this demo) or an https link.
const photo = (message) => z.string().refine((v) => v === "" || isHttpsUrl(v) || /^data:image\/(jpeg|png|webp);base64,/.test(v), message);

export const talentSchema = z
  .object({
    firstName: z.string().trim().min(1, "Enter a first name.").max(40, "Keep it under 40 characters."),
    lastName: z.string().trim().max(60, "Keep it under 60 characters."),
    // Disciplines, locations and languages come from editable lists (the form
    // offers listed values or adds one); the talent service checks disciplines.
    primaryRole: z.string().trim().min(1, "Choose their main discipline."),
    otherRoles: z.array(z.string().trim().min(1)).max(4, "Up to 4 other disciplines."),
    skills: z.array(z.string().trim().min(1).max(30)).max(10, "Up to 10 skills."),
    experience: z.enum(EXPERIENCE, { message: "Choose their experience." }),
    base: z.string().trim().min(1, "Choose where they're based."),
    languages: z.array(z.string().trim().min(1)).min(1, "Add at least one language.").max(6, "Up to 6 languages."),
    availability: z.enum(AVAILABILITY.map((a) => a.value)),
    published: z.boolean(),
    phone: z.union([z.literal(""), z.string().trim().regex(/^\+?[0-9 ()-]{7,20}$/, "Enter a phone number, e.g. +256 772 000 000.")]),
    email: z.union([z.literal(""), z.string().trim().max(120).email("Enter a valid email address.")]),
    shortBio: z.string().trim().max(700, "Keep the bio under 700 characters."),
    profileImg: photo("Upload a photo or paste an https:// link.").refine(Boolean, "Add a profile photo."),
    headerImage: photo("Upload a photo or paste an https:// link."),
    // Extra poses; only sent once the API stores them (talentPhotos).
    photos: z.array(photo("Upload a photo or paste an https:// link.").refine(Boolean)).max(MAX_TALENT_PHOTOS, `Up to ${MAX_TALENT_PHOTOS} extra photos.`).optional(),
  })
  .refine((v) => !v.otherRoles.includes(v.primaryRole), { path: ["otherRoles"], message: "The main discipline is already set above." })
  .refine((v) => !v.published || v.shortBio.length >= 40, { path: ["shortBio"], message: "Published talent needs a bio of at least 40 characters." });

export const EMPTY_TALENT = {
  firstName: "", lastName: "", primaryRole: "Actor", otherRoles: [], skills: [], experience: EXPERIENCE[1], base: "Kampala",
  languages: ["English"], availability: "available", published: false, phone: "", email: "", shortBio: "", profileImg: "", headerImage: "",
  // Left out while the live API doesn't take it, so a save never sends a field the server doesn't know.
  ...(talentPhotos ? { photos: [] } : {}),
};

/** The form's fields from a stored talent (drops id, talentId and projects). */
export const toFormValues = (t) => Object.fromEntries(Object.keys(EMPTY_TALENT).map((k) => [k, t[k] ?? EMPTY_TALENT[k]]));
