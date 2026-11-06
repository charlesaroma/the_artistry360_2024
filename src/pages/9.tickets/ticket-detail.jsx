/* Ticket Page (one ticket) */
// /tickets/:id: the image, what it is for, and the buy panel. After paying,
// the tickets with their QR codes appear in place of the form. Also where
// PesaPal's return lands in a full tab (?OrderMerchantReference=…).
import { useState } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, CalendarClock, LoaderCircle, MapPin } from "lucide-react";

import PageLoader from "@/components/ui/PageLoader";
import { ticketSeo } from "@/seo/seo";
import { useSeo } from "@/seo/useSeo";
import { usePaymentReturn, useTicketEvent } from "@/store/tanstackStore/queries/site";
import { ticketWhen } from "@/utils/tickets";
import IssuedTickets from "./sections/IssuedTickets";
import PayDialog from "./sections/PayDialog";
import TicketPurchase from "./sections/TicketPurchase";

export default function TicketDetailPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { data: event, isLoading } = useTicketEvent(id);
  useSeo(event && ticketSeo(event));

  const [issued, setIssued] = useState(null);
  const [checkout, setCheckout] = useState(null);
  const [payError, setPayError] = useState("");

  // Back from PesaPal in a full tab: the order is checked, never taken at the URL's word.
  const payment = usePaymentReturn(params.get("OrderMerchantReference"));
  const returned = payment.order?.status === "completed" ? payment.order.tickets : null;
  const tickets = issued ?? returned;

  if (isLoading) return <PageLoader />;
  // A draft or unknown ticket: back to the list.
  if (!event) return <Navigate to="/tickets" replace />;

  const when = ticketWhen(event.startsAt);

  return (
    <div className="page-top section-b relative w-full">
      <div className="shell flex flex-col gap-8">
        <Link to="/tickets" className="inline-flex min-h-11 w-fit items-center gap-2 text-xs font-bold uppercase tracking-widest text-text-secondary hover:text-brand">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All tickets
        </Link>

        {payment.checking && !tickets && (
          <p role="status" className="flex items-center gap-3 rounded-2xl border border-white/10 bg-surface-card p-4 text-small text-text-secondary">
            <LoaderCircle className="h-5 w-5 animate-spin text-brand" aria-hidden="true" /> Confirming your payment with PesaPal…
          </p>
        )}
        {payError && <p role="alert" className="rounded-2xl border border-danger/30 bg-danger/10 p-4 text-small font-semibold text-danger">{payError}</p>}
        {tickets && <IssuedTickets tickets={tickets} event={event} />}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-start">
          <div className="flex flex-col gap-6">
            <img src={event.image} alt="" className="aspect-[4/3] w-full rounded-3xl object-cover" />
            <div>
              <h1 className="text-title text-text-primary">{event.title}</h1>
              <div className="mt-4 flex flex-col gap-2 text-body text-text-secondary">
                {when && <p className="flex items-center gap-2"><CalendarClock className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" /> {when}</p>}
                {event.venue && <p className="flex items-center gap-2"><MapPin className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" /> {event.venue}</p>}
              </div>
              <p className="mt-6 whitespace-pre-line text-lead leading-relaxed text-text-secondary">{event.description}</p>
            </div>
          </div>

          {/* After buying, the tickets above are what matters; the panel stays for more. */}
          <div className="lg:sticky lg:top-28">
            <TicketPurchase
              key={tickets ? "bought" : "buying"}
              event={event}
              onIssued={(t) => { setPayError(""); setIssued(t); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              onCheckout={setCheckout}
            />
          </div>
        </div>
      </div>

      <PayDialog
        checkout={checkout}
        onClose={() => setCheckout(null)}
        onCompleted={(order) => { setCheckout(null); setPayError(""); setIssued(order.tickets ?? []); window.scrollTo({ top: 0, behavior: "smooth" }); }}
        onFailed={(message) => { setCheckout(null); setPayError(message.replace("nothing was added", "no tickets were issued")); }}
      />
    </div>
  );
}
