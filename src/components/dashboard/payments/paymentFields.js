/* Payment Status */
// As the payment provider reports a payment (PesaPal's IPN, or Apple / Google
// for the app). Shared by Streaming and Voting › Transactions.
export const PAYMENT_STATUS = {
  completed: { label: "Completed", chip: "border-success/20 bg-success-muted text-success" },
  pending: { label: "Pending", chip: "border-warning/30 bg-warning/10 text-warning" },
  failed: { label: "Failed", chip: "border-danger/30 bg-danger/10 text-danger" },
  // Closed unpaid after 3 hours: the payer closed PesaPal or never entered their details. Not a failure.
  abandoned: { label: "Abandoned", chip: "border-white/15 bg-white/5 text-text-secondary" },
  // Paid, then refunded or charged back: its votes were taken back.
  reversed: { label: "Reversed", chip: "border-white/15 bg-white/5 text-text-muted" },
};

/** "12 Oct 2026, 14:05", Kampala time: when the payment was recorded. */
export const paidAt = (iso) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Kampala" });

/** Amount colour by status: failed ones are struck through. */
export const AMOUNT_TONE = { completed: "text-success", pending: "text-warning", failed: "text-text-muted line-through decoration-1", abandoned: "text-text-muted line-through decoration-1", reversed: "text-text-muted line-through decoration-1" };
