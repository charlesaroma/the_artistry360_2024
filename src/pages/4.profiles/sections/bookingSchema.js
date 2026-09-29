/* Booking Request Schema */
import { z } from "zod";

export const PROJECT_TYPES = ["Film", "Series", "Commercial", "Music video", "Stage", "Event", "Voice-over", "Other"];

/**
 * What a guest sends. Lengths are capped so nothing oversized is stored; the
 * server checks all of it again. An email or a phone is required: it is the
 * only way the team can reply. `website` is a honeypot: people never see it,
 * bots fill it in.
 */
export const bookingSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your name.").max(80, "Keep it under 80 characters."),
    email: z.union([z.literal(""), z.string().trim().max(120).email("Enter a valid email address.")]),
    phone: z.union([z.literal(""), z.string().trim().regex(/^\+?[0-9 ()-]{7,20}$/, "Enter a phone number, e.g. +256 772 000 000.")]),
    organisation: z.string().trim().max(120, "Keep it under 120 characters."),
    projectType: z.enum(PROJECT_TYPES, { message: "Choose the kind of project." }),
    dates: z.string().trim().max(120, "Keep it under 120 characters."),
    message: z.string().trim().min(10, "Tell us a little about the project (at least 10 characters).").max(1000, "Keep it under 1,000 characters."),
    consent: z.literal(true, { message: "Please agree so we can contact you about this request." }),
    website: z.string().max(0).optional().or(z.string()),
  })
  .refine((v) => v.email || v.phone, { path: ["email"], message: "Leave an email or a phone number so we can reach you." });

export const EMPTY_BOOKING = {
  name: "", email: "", phone: "", organisation: "", projectType: "Film", dates: "", message: "", consent: false, website: "",
};
