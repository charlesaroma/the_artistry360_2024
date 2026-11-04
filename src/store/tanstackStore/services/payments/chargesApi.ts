/* Payment Charges Service */
// The percentages added on top of every price, for checkouts to show the
// total. Live: `GET payments/charges` (public).
import { mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { RequestOptions } from "../api/types";
import { DEFAULT_RATES } from "@/utils/charges";

export interface ChargeRates {
  pesapalPercent: number;
  maintenancePercent: number;
}

export const getChargeRates = ({ signal }: RequestOptions = {}) =>
  !useMockApi ? http.get<ChargeRates>(routes.paymentCharges, { signal }) : mockApi((): ChargeRates => DEFAULT_RATES, 50, signal);
