/* Payment Charges */
// The charges added on top of every price, the same sum the server does
// (server/src/services/payments/charges.mjs): system maintenance, then
// PesaPal's fee on the whole amount it collects, rounded up to whole UGX.
// The server's is the one charged; this shows it before checkout.

export const DEFAULT_RATES = { pesapalPercent: 3.5, maintenancePercent: 5 };

/**
 * What the added amount is called on every screen: PesaPal's payment fee plus the platform's maintenance share,
 * so it is named for both. One place to change it (a receipt or email from the server should say the same).
 */
export const FEE_LABEL = "Service & payment fee";
/** The short heads-up next to a price, before the final summary. */
export const FEE_NOTE = "plus service & payment fee";

export function chargesFor(priceUGX, { pesapalPercent, maintenancePercent } = DEFAULT_RATES) {
  const maintenanceUGX = Math.round((priceUGX * maintenancePercent) / 100);
  const totalUGX = Math.ceil((priceUGX + maintenanceUGX) / (1 - pesapalPercent / 100));
  return { priceUGX, chargesUGX: totalUGX - priceUGX, totalUGX };
}
