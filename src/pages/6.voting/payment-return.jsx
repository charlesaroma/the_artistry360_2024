/* Payment Return */
import { useEffect } from "react";
import { Navigate, useParams, useSearchParams } from "react-router-dom";
import { LoaderCircle } from "lucide-react";

/** The message the PesaPal window listens for (sections/campaignDetail/PesapalStep.jsx). */
const MESSAGE = "a360:payment-return";

const framed = (() => {
  try {
    return window.self !== window.top;
  } catch {
    return true; // a parent on another origin can't be read: still framed
  }
})();

/**
 * Where PesaPal sends the payer when they finish: /payment/return/:campaignId
 * (or /payment/return/tickets/:id) ?OrderTrackingId=…&OrderMerchantReference=…. Inside the site's PesaPal
 * window, it tells the window (same origin only) and the window checks the
 * order. In a full tab (the "open in a new tab" link), it goes on to the
 * campaign page, which checks the order the same way. Either way the server
 * asks PesaPal; nothing here is trusted.
 */
export default function PaymentReturnPage({ section = "voting" }) {
  // /payment/return/:campaignId (voting) or /payment/return/tickets/:id (tickets).
  const params = useParams();
  const id = params.id ?? params.campaignId;
  const [searchParams] = useSearchParams();
  const reference = searchParams.get("OrderMerchantReference");

  useEffect(() => {
    if (framed) window.parent.postMessage({ type: MESSAGE, reference }, window.location.origin);
  }, [reference]);

  if (!framed) return <Navigate to={`/${section}/${encodeURIComponent(id)}?${searchParams}`} replace />;
  return (
    <main className="grid min-h-dvh place-items-center bg-surface-card p-6 text-center">
      <p role="status" className="flex items-center gap-3 text-sm text-text-secondary">
        <LoaderCircle className="h-5 w-5 animate-spin text-brand" aria-hidden="true" />
        Payment received. Finishing up…
      </p>
    </main>
  );
}
