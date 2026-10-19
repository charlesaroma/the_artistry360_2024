/* Plan Schema */
import { z } from "zod";

export const INTERVALS = [
  { value: "month", label: "Monthly" },
  { value: "quarter", label: "Every 3 months" },
  { value: "year", label: "Yearly" },
];

export const planSchema = z.object({
  name: z.string().trim().min(1, "Name the plan."),
  priceUGX: z.coerce.number().int().min(1000, "At least UGX 1,000."),
  interval: z.enum(["month", "quarter", "year"]),
  benefits: z.string().trim(),
  active: z.boolean(),
  highlight: z.boolean(),
});

export const toPlanForm = (p) => ({
  name: p?.name ?? "",
  priceUGX: p?.priceUGX ?? 20000,
  interval: p?.interval ?? "month",
  benefits: (p?.benefits ?? []).join("\n"),
  active: p?.active ?? true,
  highlight: p?.highlight ?? false,
});

export const fromPlanForm = (v) => ({ ...v, benefits: v.benefits.split("\n").map((b) => b.trim()).filter(Boolean) });
