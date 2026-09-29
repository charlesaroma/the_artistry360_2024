/* Subscription Plans Service */
import { mockApi } from "@/store/tanstackStore/services/api/mock";
import { createCollection } from "../store/collectionStore";
import { streamingPlansSeed, subscribersSeed } from "@/data/streamingPlans";

const plans = createCollection("streaming-plans", streamingPlansSeed, { idPrefix: "plan" });

export const listPlans = () => mockApi(plans.list);
export const createPlan = (data) => mockApi(() => plans.create(data));
export const updatePlan = (id, data) => mockApi(() => plans.update(id, data));
export const deletePlan = (id) => mockApi(() => plans.remove(id));

/** Read-only here: subscriptions are created by PesaPal payments, not by staff. */
export const listSubscribers = () => mockApi(() => subscribersSeed);
