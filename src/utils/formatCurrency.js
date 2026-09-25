/* Currency */
// Prices are held in whole Uganda shillings; UGX has no minor unit.
const UGX = new Intl.NumberFormat("en-UG", {
  style: "currency",
  currency: "UGX",
  maximumFractionDigits: 0,
});

export function formatUGX(amount) {
  return UGX.format(Number(amount) || 0);
}
