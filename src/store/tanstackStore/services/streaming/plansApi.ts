/* Subscription Plans Service (realm: admin to write; the stream site reads plans) */
import { mockApi } from "@/store/tanstackStore/services/api/mock";
import type { Id, RequestOptions } from "@/store/tanstackStore/services/api/types";
import { createCollection, type NewRow } from "../store/collectionStore";
import type { Plan, Subscriber } from "../types";
import { streamingPlansSeed, subscribersSeed } from "@/data/streamingPlans";

const plans = createCollection<Plan>("streaming-plans", streamingPlansSeed as Plan[], { idPrefix: "plan" });

export const listPlans = ({ signal }: RequestOptions = {}) => mockApi(plans.list, 250, signal);
export const createPlan = (data: NewRow<Plan>) => mockApi(() => plans.create(data));
export const updatePlan = (id: Id, data: Partial<Plan>) => mockApi(() => plans.update(id, data));
export const deletePlan = (id: Id) => mockApi(() => plans.remove(id));

/** Read-only here: subscriptions are created by PesaPal payments, not by admins. Finance role. */
export const listSubscribers = ({ signal }: RequestOptions = {}) =>
  mockApi(() => subscribersSeed as Subscriber[], 250, signal);
