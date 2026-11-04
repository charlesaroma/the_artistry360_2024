/* System Maintenance Queries */
import { queryOptions, useMutation } from "@tanstack/react-query";

import * as api from "../../services/payments/maintenanceApi";
import { adminRoot } from "../keys";

export type { MaintenanceEarning, MaintenancePayout, MaintenanceSummary } from "../../services/payments/maintenanceApi";

export const maintenanceQueries = {
  all: () => [...adminRoot, "maintenance"] as const,
  summary: () => queryOptions({ queryKey: [...maintenanceQueries.all(), "summary"] as const, queryFn: ({ signal }) => api.getMaintenance({ signal }), meta: { label: "system maintenance" } }),
  earnings: () => queryOptions({ queryKey: [...maintenanceQueries.all(), "earnings"] as const, queryFn: ({ signal }) => api.listEarnings({ signal }), meta: { label: "the payments" } }),
};

/** The Overview's "payout due" too. */
const touched = [maintenanceQueries.all(), [...adminRoot, "overview"] as const];

export const useRecordMaintenancePayout = () => useMutation({ mutationFn: api.recordPayout, meta: { handlesErrors: true, invalidates: touched, success: "Payout recorded." } });
export const useSetChargeRates = () =>
  useMutation({ mutationFn: api.setRates, meta: { handlesErrors: true, invalidates: [...touched, ["site", "charges"] as const], success: "Rates saved. New payments use them." } });
