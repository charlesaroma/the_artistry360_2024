/* Live Class Schema */
import { z } from "zod";

export const liveClassSchema = z
  .object({
    title: z.string().trim().min(1, "Name the class."),
    instructor: z.string().trim().min(1, "Who is teaching?"),
    startsAt: z.string().min(1, "Pick a start time."),
    durationMinutes: z.coerce.number().int().min(15, "At least 15 minutes.").max(480, "At most 8 hours."),
    tier: z.enum(["free", "subscription", "ppv"]),
    priceUGX: z.coerce.number().int().min(0),
    description: z.string().trim().max(1000),
    recordReplay: z.boolean(),
  })
  .refine((v) => v.tier !== "ppv" || v.priceUGX >= 500, { path: ["priceUGX"], message: "Pay-per-view needs at least UGX 500." });
