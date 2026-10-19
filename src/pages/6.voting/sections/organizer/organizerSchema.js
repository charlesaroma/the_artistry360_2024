/* Organiser Schema */
import { z } from "zod";

export const CAMPAIGN_TYPES = [
  "Beauty Pageant",
  "Music Competition",
  "Film Festival",
  "Acting / Film",
  "School / Education",
  "Sports",
  "Other",
];

export const CONTESTANT_RANGES = ["Under 10", "10–30", "30–100", "Over 100"];
export const START_OPTIONS = ["As soon as possible", "Within a month", "In 1–3 months", "Not sure yet"];

const choice = (list, message) => z.string().refine((v) => list.includes(v), message);

// No password: organisers don't get accounts. The Studio team sets up
// every campaign after talking to them.
export const organizerSchema = z.object({
  orgName: z.string().trim().min(1, "Enter your organisation's name").max(120),
  contactName: z.string().trim().min(1, "Enter your name").max(80),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z.string().trim().regex(/^\+?[\d\s-]{9,16}$/, "Enter a phone number, e.g. +256 700 000 000"),
  campaignType: choice(CAMPAIGN_TYPES, "Choose the kind of campaign"),
  campaignName: z.string().trim().max(120),
  contestants: choice(CONTESTANT_RANGES, "Choose roughly how many"),
  start: choice(START_OPTIONS, "Choose when you'd like to start"),
  description: z.string().trim().max(1000, "Keep it under 1,000 characters"),
  agreed: z.literal(true, { error: "Please agree to the terms to send your request" }),
});
