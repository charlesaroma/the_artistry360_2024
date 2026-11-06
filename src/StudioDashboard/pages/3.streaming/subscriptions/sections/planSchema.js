/* Plan Schema */
import { z } from "zod";

export const planSchema = z.object({
  name: z.string().trim().min(1, "Name the plan."),
  priceUGX: z.coerce.number().int().min(1000, "At least UGX 1,000."),
  interval: z.string().min(1, "Pick how it is billed."),
  benefits: z.string().trim(),
  active: z.boolean(),
  highlight: z.boolean(),
});

export const toPlanForm = (p, firstPeriod = "month") => ({
  name: p?.name ?? "",
  priceUGX: p?.priceUGX ?? 20000,
  interval: p?.interval ?? firstPeriod,
  benefits: (p?.benefits ?? []).join("\n"),
  active: p?.active ?? true,
  highlight: p?.highlight ?? false,
});

export const fromPlanForm = (v) => ({ ...v, benefits: v.benefits.split("\n").map((b) => b.trim()).filter(Boolean) });
