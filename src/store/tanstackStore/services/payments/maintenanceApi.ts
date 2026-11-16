/* System Maintenance Service (Studio, Finance and Super Admin) */
// What the maintenance charge has earned for the developers, what's been
// paid out, and what's waiting. PesaPal can't send money out, so payouts
// are sent by hand and recorded here. Live: `payments/maintenance`
// (server/src/services/payments/maintenance.mjs). Mocks: an empty ledger.
import { ApiError, mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { RequestOptions } from "../api/types";

const admin = { realm: "admin" as const };

export interface Share {
  name: string;
  amountUGX: number;
}

export interface MaintenancePayout {
  id: string;
  amountUGX: number;
  shares: Share[];
  method: string;
  reference: string;
  note: string;
  paidAt: string;
  recordedByName: string;
}

export interface MaintenanceSummary {
  rates: { pesapalPercent: number; maintenancePercent: number; payoutThresholdUGX: number; recipients: { name: string; percent: number }[] };
  /** Earned less paid out; below zero after a refund that came after a payout. */
  balanceUGX: number;
  shares: Share[];
  due: boolean;
  earned: { thisMonthUGX: number; lastMonthUGX: number; allTimeUGX: number };
  paidOutUGX: number;
  months: { month: string; votes: number; vip: number; plans: number; rentals: number; tickets?: number }[];
  payouts: MaintenancePayout[];
}

export interface MaintenanceEarning {
  id: string;
  reference: string;
  module: "voting" | "streaming";
  kind: string;
  itemName: string | null;
  amountUGX: number;
  maintenanceUGX: number;
  pesapalFeeUGX: number;
  totalUGX: number;
  maintenancePercent: number;
  status: "paid" | "refunded";
  method: string;
  paidAt: string;
}

const rates = { pesapalPercent: 3.5, maintenancePercent: 5, payoutThresholdUGX: 200000, recipients: [{ name: "Josh", percent: 50 }, { name: "Charlie", percent: 50 }] };
const month = (offset: number) => {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + offset);
  return d.toISOString().slice(0, 7);
};
const emptySummary = (): MaintenanceSummary => ({
  rates,
  balanceUGX: 0,
  shares: rates.recipients.map((r) => ({ name: r.name, amountUGX: 0 })),
  due: false,
  earned: { thisMonthUGX: 0, lastMonthUGX: 0, allTimeUGX: 0 },
  paidOutUGX: 0,
  months: [-5, -4, -3, -2, -1, 0].map((o) => ({ month: month(o), votes: 0, vip: 0, plans: 0, rentals: 0, tickets: 0 })),
  payouts: [],
});
const needsApi = () => new ApiError("Recording payouts needs the live API.", 409);

export const getMaintenance = ({ signal }: RequestOptions = {}) =>
  !useMockApi ? http.get<MaintenanceSummary>(routes.maintenance, { ...admin, signal }) : mockApi(emptySummary, 200, signal);

export const listEarnings = ({ signal }: RequestOptions = {}) =>
  !useMockApi ? http.getArray<MaintenanceEarning>(`${routes.maintenance}/earnings`, { ...admin, signal }) : mockApi((): MaintenanceEarning[] => [], 200, signal);

export const recordPayout = (body: { amountUGX: number; method: string; reference: string; note?: string; paidAt?: string }) =>
  !useMockApi ? http.post<MaintenancePayout>(`${routes.maintenance}/payouts`, body, admin) : mockApi<MaintenancePayout>(() => { throw needsApi(); });

/** A Super Admin only. */
export const setRates = (body: { pesapalPercent: number; maintenancePercent: number; payoutThresholdUGX: number }) =>
  !useMockApi ? http.put<MaintenanceSummary["rates"]>(`${routes.maintenance}/rates`, body, admin) : mockApi<MaintenanceSummary["rates"]>(() => { throw needsApi(); });
