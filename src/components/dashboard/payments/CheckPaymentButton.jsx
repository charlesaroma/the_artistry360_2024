/* Check Payment Button */
import { useMutation } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";

import { checkPayment } from "@/store/tanstackStore/queries/admin";
import { adminRoot } from "@/store/tanstackStore/queries/keys";

/**
 * Transactions › Check: asks PesaPal about this payment now. If it went
 * through, it completes and its votes (or plan, or rental) are added; the
 * answer shows as a notice and the lists refresh. Only for payments PesaPal
 * took (an app store purchase isn't PesaPal's to answer).
 */
export default function CheckPaymentButton({ reference }) {
  const check = useMutation({
    mutationFn: () => checkPayment(reference),
    // Everything a payment can change in the Studio: orders, totals, campaigns, subscribers.
    meta: { invalidates: [adminRoot], success: (result) => result.message },
  });
  return (
    <button
      type="button"
      onClick={() => check.mutate()}
      disabled={check.isPending}
      title="Ask PesaPal about this payment now"
      className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-border-subtle px-2.5 text-xs font-bold text-text-primary hover:bg-surface-card disabled:cursor-wait disabled:opacity-60"
    >
      <RefreshCw className={`h-3.5 w-3.5 ${check.isPending ? "animate-spin" : ""}`} aria-hidden="true" />
      {check.isPending ? "Checking…" : "Check"}
    </button>
  );
}
