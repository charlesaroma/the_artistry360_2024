/* Payment Failed Step */
import { CircleAlert, RotateCcw } from "lucide-react";

import { failureHint } from "@/utils/paymentFailure";

/**
 * PesaPal turned the payment down: why (in PesaPal's words, with what to do
 * about it when we recognise the reason), the reference for support, and
 * Try again, which goes back to the package or the votes to start a new
 * payment. Nothing was added.
 */
export default function PaymentFailedStep({ titleId, failure, onRetry, onClose }) {
  const hint = failureHint(failure.reason);
  const what = failure.kind === "vip" ? "Your VIP pass isn't active" : "No votes were added";
  return (
    <div className="flex flex-col items-center gap-5 p-6 pt-12 text-center sm:p-8 sm:pt-12">
      <div className="grid h-16 w-16 place-items-center rounded-full bg-danger/15 text-danger">
        <CircleAlert className="h-8 w-8" aria-hidden="true" />
      </div>
      <div className="flex flex-col gap-2">
        <h2 id={titleId} className="text-xl font-bold text-text-primary">
          Payment didn't go through
        </h2>
        <p className="text-sm text-text-secondary">{what}. You can try again now.</p>
      </div>

      <div role="alert" className="w-full rounded-2xl border border-danger/30 bg-danger/10 px-4 py-3 text-left text-sm">
        <p className="font-semibold text-danger">{failure.reason ? `PesaPal says: ${failure.reason}` : "PesaPal didn't confirm this payment."}</p>
        {hint && <p className="mt-1 text-text-secondary">{hint}</p>}
        {!failure.reason && (
          <p className="mt-1 text-text-secondary">
            Usually that's a balance that wasn't enough, a prompt that timed out or was declined, or a wrong PIN. Check your balance, then try again, or pay with another number or a card.
          </p>
        )}
      </div>

      <div className="flex w-full flex-col gap-3">
        <button type="button" onClick={onRetry} className="btn btn-primary btn-lg">
          <RotateCcw className="h-4 w-4" aria-hidden="true" /> Try again
        </button>
        <button type="button" onClick={onClose} className="cursor-pointer py-2 text-sm font-semibold text-text-muted hover:text-text-primary">
          Close
        </button>
      </div>

      <p className="text-xs text-text-muted">
        If money left your account, contact us and quote <span className="font-mono">{failure.reference}</span>.
      </p>
    </div>
  );
}
