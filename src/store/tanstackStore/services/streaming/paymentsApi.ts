/* Stream Payments Service (Studio, realm: admin) */
// Every streaming payment, newest first, with the plan or title it bought.
// Live: `GET payments/orders?module=streaming`, written by PesaPal's IPN and
// the app-store notifications only (docs/17-api-server.md).
import { mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { RequestOptions } from "../api/types";
import { createCollection } from "../store/collectionStore";
import type { StreamPayment, StreamPaymentRow } from "../types";
import { listPlans } from "./plansApi";
import { listTitles } from "./titlesApi";
import { streamPaymentsSeed } from "@/data/streamPayments";

const payments = createCollection<StreamPayment>("stream-payments", streamPaymentsSeed as StreamPayment[], { idPrefix: "spay" });

export const listStreamPayments = async ({ signal }: RequestOptions = {}): Promise<StreamPaymentRow[]> => {
  // None yet: streaming starts taking payments with its checkout.
  if (!useMockApi) return http.get<StreamPaymentRow[]>(routes.paymentOrders, { realm: "admin", params: { module: "streaming" }, signal });
  const [plans, titles] = await Promise.all([listPlans({ signal }), listTitles({ signal })]);
  const names = new Map<string, string>([...plans.map((p) => [String(p.id), `${p.name} plan`] as const), ...titles.map((t) => [String(t.id), t.title] as const)]);
  return mockApi(
    () =>
      payments
        .list()
        .map((p) => ({ ...p, itemName: names.get(String(p.planId ?? p.titleId)) ?? (p.titleId ? "Removed title" : "Removed plan") }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    0,
    signal,
  );
};
