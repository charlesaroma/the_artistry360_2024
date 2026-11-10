/* PesaPal Step */
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ExternalLink, LoaderCircle, Lock, Smartphone } from "lucide-react";

import { networkFeeAllowance } from "@/utils/charges";

import { useCheckoutWindow } from "@/store/tanstackStore/queries/site";

const ugx = (n) => `UGX ${(n || 0).toLocaleString("en-UG")}`;

/**
 * PesaPal's own payment page, inside the vote window (PesaPal supports
 * this). The payer never leaves the campaign. The window learns the outcome
 * two ways: the return page inside the frame says PesaPal is done
 * (payment-return.jsx), and the order is checked every few seconds anyway,
 * which also catches a payment approved on the phone or finished in another
 * tab. Only the server's answer (it asks PesaPal) counts.
 */
export default function PesapalStep({ titleId, checkout, onCompleted, onFailed, onBack }) {
  const payment = useCheckoutWindow(checkout.reference);
  const [loaded, setLoaded] = useState(false);
  const status = payment.order?.status;

  // The return page inside the frame: ask the server at once rather than wait for the next check.
  const { recheck } = payment;
  useEffect(() => {
    const onMessage = (e) => {
      if (e.origin !== window.location.origin || e.data?.type !== "a360:payment-return") return;
      if (e.data.reference === checkout.reference) recheck();
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [checkout.reference, recheck]);

  // Settled: hand over once.
  const settled = useRef(false);
  useEffect(() => {
    if (settled.current || !payment.order) return;
    if (status === "completed") {
      settled.current = true;
      onCompleted(payment.order);
    } else if (status === "failed" || status === "reversed") {
      settled.current = true;
      onFailed({ reference: checkout.reference, kind: checkout.kind, reason: payment.order.failReason ?? "" });
    }
  }, [status, payment.order, checkout.reference, checkout.kind, onCompleted, onFailed]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-3 border-b border-white/5 p-4 pr-16">
        <button type="button" onClick={onBack} aria-label="Back" className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full text-text-muted transition-colors hover:bg-white/5 hover:text-text-primary">
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="min-w-0">
          <h2 id={titleId} className="flex items-center gap-1.5 truncate text-base font-bold text-text-primary">
            <Lock className="h-4 w-4 shrink-0 text-success" aria-hidden="true" /> Secure payment by PesaPal
          </h2>
          <p className="truncate text-xs text-text-muted">
            {ugx(checkout.amountUGX)} · {checkout.label}
          </p>
        </div>
      </div>

      {/* What happens after the form: the step people miss. */}
      {!payment.gaveUp && (
        <p className="flex items-start gap-2 border-b border-white/5 bg-brand/10 px-5 py-2.5 text-xs leading-relaxed text-text-secondary">
          <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
          <span>
            <strong className="text-text-primary">After you enter your number, check your phone:</strong> a prompt arrives from MTN or Airtel. Approve it with your PIN and this window updates by itself. Have at least {ugx(checkout.amountUGX + networkFeeAllowance(checkout.amountUGX))} on your phone.
          </span>
        </p>
      )}

      <div className="relative min-h-0 flex-1 bg-white">
        {!loaded && (
          <p role="status" className="absolute inset-0 grid place-items-center bg-surface-card text-sm text-text-secondary">
            <span className="flex items-center gap-3">
              <LoaderCircle className="h-5 w-5 animate-spin text-brand" aria-hidden="true" /> Opening PesaPal…
            </span>
          </p>
        )}
        <iframe
          src={checkout.redirectUrl}
          title="PesaPal payment"
          allow="payment"
          onLoad={() => setLoaded(true)}
          className="h-full min-h-[560px] w-full border-0"
        />
      </div>

      <div className="flex flex-col gap-1.5 border-t border-white/5 px-5 py-3 text-xs text-text-muted sm:flex-row sm:items-center sm:justify-between">
        <span>
          {payment.gaveUp
            ? "PesaPal hasn't confirmed yet. If you paid, it will count as soon as it does."
            : "Waiting for you to approve on your phone. Keep this open; it updates by itself."}
        </span>
        <a href={checkout.redirectUrl} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-1 font-semibold text-text-secondary underline underline-offset-2 hover:text-brand">
          Open in a new tab <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
