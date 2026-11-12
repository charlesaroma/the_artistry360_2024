/* Ticket Page (one ticket) */
// /tickets/:id: the image, what it is for, and the buy panel. After paying,
// the tickets with their QR codes appear in place of the form. Also where
// PesaPal's return lands in a full tab (?OrderMerchantReference=…).
import { useState } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, LoaderCircle } from "lucide-react";

import TicketOverview from "@/components/tickets/TicketOverview";
import PageLoader from "@/components/ui/PageLoader";
import { ticketSeo } from "@/seo/seo";
import { useSeo } from "@/seo/useSeo";
import { useTicketedEvents } from "@/components/tickets/useEventTickets";
import { usePaymentReturn, useTicketEvent } from "@/store/tanstackStore/queries/site";
import IssuedTickets from "./sections/IssuedTickets";
import ShareButton from "@/components/ui/ShareButton";
import PayDialog from "./sections/PayDialog";
import TicketPurchase from "./sections/TicketPurchase";

export default function TicketDetailPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { data: event, isLoading } = useTicketEvent(id);
  // The news post this ticket is for, when it has one (the post holds the link).
  const { data: posts = [] } = useTicketedEvents();
  const post = posts.find((p) => p.ticketEventId === id);
  useSeo(event && ticketSeo(event));

  const [issued, setIssued] = useState(null); // { tickets, receipt }
  const [checkout, setCheckout] = useState(null);
  const [payError, setPayError] = useState("");

  // Back from PesaPal in a full tab: the order is checked, never taken at the URL's word.
  const payment = usePaymentReturn(params.get("OrderMerchantReference"));
  const returned = payment.order?.status === "completed" ? { tickets: payment.order.tickets, receipt: { reference: payment.order.reference, amountUGX: payment.order.amountUGX } } : null;
  const bought = issued ?? returned;
  const tickets = bought?.tickets ?? null;

  if (isLoading) return <PageLoader />;
  // A draft or unknown ticket: back to the list.
  if (!event) return <Navigate to="/tickets" replace />;

  return (
    <div className="page-top section-b relative w-full">
      <div className="shell flex flex-col gap-8">
        <div className="flex flex-wrap items-center justify-between gap-x-6">
          <Link to="/tickets" className="inline-flex min-h-11 w-fit items-center gap-2 text-xs font-bold uppercase tracking-widest text-text-secondary hover:text-brand">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All tickets
          </Link>
          <div className="flex items-center gap-4">
            {post && (
              <Link to={`/events/${post.id}`} className="inline-flex min-h-11 items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand hover:text-brand-light">
                About this event <span aria-hidden="true">→</span>
              </Link>
            )}
            <ShareButton title={event.title} text={`Get tickets for ${event.title}`} path={`/tickets/${event.id}`} />
          </div>
        </div>

        {payment.checking && !tickets && (
          <p role="status" className="flex items-center gap-3 rounded-2xl border border-white/10 bg-surface-card p-4 text-small text-text-secondary">
            <LoaderCircle className="h-5 w-5 animate-spin text-brand" aria-hidden="true" /> Confirming your payment with PesaPal…
          </p>
        )}
        {payError && <p role="alert" className="rounded-2xl border border-danger/30 bg-danger/10 p-4 text-small font-semibold text-danger">{payError}</p>}
        {tickets && <IssuedTickets tickets={tickets} event={event} receipt={bought.receipt} />}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-start">
          <TicketOverview event={event} />

          {/* After buying, the tickets above are what matters; the panel stays for more. */}
          <div className="lg:sticky lg:top-28">
            <TicketPurchase
              key={tickets ? "bought" : "buying"}
              event={event}
              onIssued={(t, receipt) => { setPayError(""); setIssued({ tickets: t, receipt }); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              onCheckout={setCheckout}
            />
          </div>
        </div>
      </div>

      <PayDialog
        checkout={checkout}
        onClose={() => setCheckout(null)}
        onCompleted={(order) => { setCheckout(null); setPayError(""); setIssued({ tickets: order.tickets ?? [], receipt: { reference: order.reference, amountUGX: order.amountUGX } }); window.scrollTo({ top: 0, behavior: "smooth" }); }}
        onFailed={(message) => { setCheckout(null); setPayError(message.replace("nothing was added", "no tickets were issued")); }}
      />
    </div>
  );
}
