/* Ticket Page (one ticket) */
// /tickets/:id: the image, what it is for, and the buy panel. After paying,
// the tickets with their QR codes appear in place of the form. Also where
// PesaPal's return lands in a full tab (?OrderMerchantReference=…).
import { useState } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, CalendarClock, LoaderCircle, MapPin, Ticket } from "lucide-react";

import DateBlock from "@/components/tickets/DateBlock";
import { formatUGX } from "@/utils/formatCurrency";

import PageLoader from "@/components/ui/PageLoader";
import { ticketSeo } from "@/seo/seo";
import { useSeo } from "@/seo/useSeo";
import { useEvents, usePaymentReturn, useTicketEvent } from "@/store/tanstackStore/queries/site";
import { DEFAULT_TERMS, ticketWhen } from "@/utils/tickets";
import Countdown from "./sections/Countdown";
import IssuedTickets from "./sections/IssuedTickets";
import PayDialog from "./sections/PayDialog";
import TicketPurchase from "./sections/TicketPurchase";

function Fact({ Icon, label, children }) {
  return (
    <div className="flex items-start gap-3 sm:px-5 sm:first:pl-0">
      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
      <div className="min-w-0">
        <dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">{label}</dt>
        <dd className="text-small font-semibold text-text-primary">{children}</dd>
      </div>
    </div>
  );
}

export default function TicketDetailPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { data: event, isLoading } = useTicketEvent(id);
  // The news post this ticket is for, when it has one (the post holds the link).
  const { data: posts = [] } = useEvents();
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

  const when = ticketWhen(event.startsAt);

  return (
    <div className="page-top section-b relative w-full">
      <div className="shell flex flex-col gap-8">
        <div className="flex flex-wrap items-center justify-between gap-x-6">
          <Link to="/tickets" className="inline-flex min-h-11 w-fit items-center gap-2 text-xs font-bold uppercase tracking-widest text-text-secondary hover:text-brand">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All tickets
          </Link>
          {post && (
            <Link to={`/events/${post.id}`} className="inline-flex min-h-11 items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand hover:text-brand-light">
              About this event <span aria-hidden="true">→</span>
            </Link>
          )}
        </div>

        {payment.checking && !tickets && (
          <p role="status" className="flex items-center gap-3 rounded-2xl border border-white/10 bg-surface-card p-4 text-small text-text-secondary">
            <LoaderCircle className="h-5 w-5 animate-spin text-brand" aria-hidden="true" /> Confirming your payment with PesaPal…
          </p>
        )}
        {payError && <p role="alert" className="rounded-2xl border border-danger/30 bg-danger/10 p-4 text-small font-semibold text-danger">{payError}</p>}
        {tickets && <IssuedTickets tickets={tickets} event={event} receipt={bought.receipt} />}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-start">
          <div className="flex flex-col gap-8">
            <div className="relative isolate flex min-h-[22rem] flex-col justify-end overflow-hidden rounded-[2rem] ring-1 ring-white/10 sm:min-h-[28rem]">
              <img src={event.image} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/50 to-black/5" aria-hidden="true" />
              <DateBlock startsAt={event.startsAt} className="absolute left-5 top-5 scale-110 origin-top-left" />
              <div className="flex flex-col gap-3 p-6 sm:p-8">
                <Countdown startsAt={event.startsAt} />
                {event.category && <p className="eyebrow">{event.category}</p>}
                <h1 className="text-title text-text-primary">{event.title}</h1>
                <p className="text-small text-text-secondary">Organised by <span className="font-semibold text-text-primary">{event.organizer || "The Artistry360"}</span></p>
              </div>
            </div>

            <dl className="grid grid-cols-1 gap-5 border-y border-white/10 py-5 sm:grid-cols-3 sm:divide-x sm:divide-white/10">
              <Fact Icon={CalendarClock} label="When">{when || "To be announced"}</Fact>
              <Fact Icon={MapPin} label="Where">{event.venue || "To be announced"}</Fact>
              <Fact Icon={Ticket} label="Entry">{event.fromUGX === 0 ? "Free" : `From ${formatUGX(event.fromUGX)}`}</Fact>
            </dl>

            <div className="max-w-[65ch]">
              <h2 className="eyebrow mb-3">About this event</h2>
              <p className="whitespace-pre-line text-lead leading-relaxed text-text-secondary">{event.description}</p>
            </div>

            <div className="max-w-[65ch] border-t border-white/10 pt-6">
              <h2 className="eyebrow mb-3">Good to know</h2>
              <p className="whitespace-pre-line text-small leading-relaxed text-text-muted">{event.terms || DEFAULT_TERMS}</p>
            </div>
          </div>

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
