/* Payment Status */
// As PesaPal's IPN reports a payment. Votes are added only once it completes.
export const PAYMENT_STATUS = {
  completed: { label: "Completed", chip: "border-success/20 bg-success-muted text-success" },
  pending: { label: "Pending", chip: "border-warning/30 bg-warning/10 text-warning" },
  failed: { label: "Failed", chip: "border-danger/30 bg-danger/10 text-danger" },
};

export const PAYMENT_KIND = { votes: "Votes", vip: "VIP package" };

/** "12 Oct 2026, 14:05", Kampala time: when PesaPal recorded it. */
export const paidAt = (iso) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Kampala" });
