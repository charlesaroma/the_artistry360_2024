/* Subscription Plans Service (realm: admin to write; the stream site reads plans) */
import { mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { Id, RequestOptions } from "../api/types";
import { createCollection, type NewRow } from "../store/collectionStore";
import type { Plan, Subscriber } from "../types";
import { streamingPlansSeed, subscribersSeed } from "@/data/streamingPlans";

const plans = createCollection<Plan>("streaming-plans:2", streamingPlansSeed as Plan[], { idPrefix: "plan" });

// Live: `streaming/plans` (server/src/services/streaming/plans.mjs). The Studio reads
// every plan, inactive too, under `streaming/studio/plans`; Finance edits them.
const admin = { realm: "admin" as const };
const path = (id: Id) => `${routes.streamingPlans}/${id}`;

export const listPlans = ({ signal }: RequestOptions = {}) =>
  !useMockApi ? http.getArray<Plan>(routes.studioPlans, { ...admin, signal }) : mockApi(plans.list, 250, signal);
export const createPlan = (data: NewRow<Plan>) =>
  !useMockApi ? http.post<Plan>(routes.streamingPlans, data, admin) : mockApi(() => plans.create(data));
export const updatePlan = (id: Id, data: Partial<Plan>) =>
  !useMockApi ? http.patch<Plan>(path(id), data, admin) : mockApi(() => plans.update(id, data));
export const deletePlan = (id: Id) => (!useMockApi ? http.del(path(id), admin) : mockApi(() => plans.remove(id)));

/** Read-only here: subscriptions are created by PesaPal payments, not by admins. Finance role. */
export const listSubscribers = ({ signal }: RequestOptions = {}) =>
  !useMockApi ? http.getArray<Subscriber>(routes.streamingSubscribers, { ...admin, signal }) : mockApi(() => subscribersSeed as Subscriber[], 250, signal);
