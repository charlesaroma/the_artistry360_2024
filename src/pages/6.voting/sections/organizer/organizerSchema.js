import { z } from "zod";

export const CAMPAIGN_TYPES = [
  "Beauty Pageant",
  "Music Competition",
  "Film Festival",
  "Acting / Theater",
  "School / Education",
  "Sports",
  "Other",
];

export const organizerSchema = z
  .object({
    orgName: z.string().trim().min(1, "Organization name is required"),
    contactName: z.string().trim().min(1, "Contact name is required"),
    email: z.string().trim().email("Enter a valid email address"),
    phone: z.string().trim().regex(/^\+?[\d\s-]{9,16}$/, "Enter a phone number, e.g. +256 700 000 000"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
    campaignType: z.string().min(1, "Select a campaign type"),
    description: z.string().trim().max(1000),
    agreed: z.literal(true, { error: "You must agree to the terms to proceed" }),
  })
  .refine((v) => v.password === v.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match" });
