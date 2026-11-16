/* Billing Periods Service (realm: admin) */
// Weekly, Monthly, Every 3 months, Yearly… the Studio edits this list and the
// plan form's "Billed" dropdown reads it. Until the API has
// `streaming/billing-periods` (VITE_PRICING_V2), the live Studio shows the
// three fixed periods the API already knows and cannot edit them.
import { mockApi } from "../api/mock";
import { http } from "../api/client";
import { pricingV2, useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { Id, RequestOptions } from "../api/types";
import { createCollection, type NewRow } from "../store/collectionStore";
import type { BillingPeriod } from "../types";
import { billingPeriodsSeed } from "@/data/streamingPlans";

const periods = createCollection<BillingPeriod>("streaming-billing-periods:1", billingPeriodsSeed as BillingPeriod[], { idPrefix: "per" });

const admin = { realm: "admin" as const };
const path = (id: Id) => `${routes.streamingBillingPeriods}/${id}`;

/** What the live API supports today, so existing plans keep their label. */
const FIXED = billingPeriodsSeed.filter((p) => p.id !== "week") as BillingPeriod[];

export const listBillingPeriods = ({ signal }: RequestOptions = {}) => {
  if (useMockApi) return mockApi(periods.list, 150, signal);
  return pricingV2 ? http.getArray<BillingPeriod>(routes.streamingBillingPeriods, { ...admin, signal }) : Promise.resolve(FIXED);
};
export const createBillingPeriod = (data: NewRow<BillingPeriod>) =>
  !useMockApi ? http.post<BillingPeriod>(routes.streamingBillingPeriods, data, admin) : mockApi(() => periods.create(data));
export const updateBillingPeriod = (id: Id, data: Partial<BillingPeriod>) =>
  !useMockApi ? http.patch<BillingPeriod>(path(id), data, admin) : mockApi(() => periods.update(id, data));
export const deleteBillingPeriod = (id: Id) => (!useMockApi ? http.del(path(id), admin) : mockApi(() => periods.remove(id)));
