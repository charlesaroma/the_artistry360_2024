/* Ticket Pass */
// One ticket, built to be shown at the door: the event and who runs it on the
// left, a perforated stub with the QR code on the right (below on a phone).
// The QR carries only the code; the door looks the rest up.
import { useEffect, useState } from "react";
import { Download } from "lucide-react";

import BrandLogo from "@/components/ui/brand/BrandLogo";
import { qrDataUrl } from "@/utils/qr";
import { ticketWhen } from "@/utils/tickets";

function Fact({ label, children }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">{label}</dt>
      <dd className="break-words text-small font-semibold text-text-primary">{children}</dd>
    </div>
  );
}

export default function TicketPass({ ticket, event, holder, number, total, index = 0 }) {
  const [qr, setQr] = useState("");
  useEffect(() => {
    let alive = true;
    qrDataUrl(ticket.code, 360).then((url) => alive && setQr(url));
    return () => { alive = false; };
  }, [ticket.code]);

  const when = ticketWhen(event.startsAt);
  const type = event.types?.find((t) => t.id === ticket.typeId);

  return (
    <li style={{ "--i": index }} className="rise-in ticket-pass relative flex flex-col overflow-hidden rounded-3xl bg-surface-card ring-1 ring-white/10 break-inside-avoid md:flex-row print:ring-black/30">
      <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand-600 via-brand to-brand-300" aria-hidden="true" />

      <div className="flex min-w-0 flex-1 flex-col gap-5 p-6 pt-7 sm:p-7 sm:pt-8">
        <div className="flex items-center justify-between gap-3">
          <BrandLogo className="h-7 w-auto" />
          <span className="rounded-full bg-brand/15 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-brand ring-1 ring-brand/30">{ticket.typeName}</span>
        </div>
        <div>
          <p className="text-heading text-text-primary">{event.title}</p>
          <p className="mt-1 text-small text-text-muted">Organised by <span className="font-semibold text-text-secondary">{event.organizer || "The Artistry360"}</span></p>
        </div>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-4 border-t border-white/10 pt-5">
          {when && <Fact label="Date">{when}</Fact>}
          {event.venue && <Fact label="Venue">{event.venue}</Fact>}
          {holder && <Fact label="Holder">{holder}</Fact>}
          {total > 1 && <Fact label="Ticket">{number} of {total}</Fact>}
        </dl>
        {(type?.perk) && <p className="rounded-xl bg-white/5 px-3 py-2 text-small text-text-secondary">Includes: {type.perk}</p>}
      </div>

      {/* The tear line, with a notch cut out of each end. */}
      <div className="relative flex shrink-0 flex-col items-center gap-3 border-t border-dashed border-white/25 p-6 md:w-60 md:border-l md:border-t-0">
        <span aria-hidden="true" className="absolute -top-3 -left-3 h-6 w-6 rounded-full bg-surface-primary md:-left-3 md:-top-3 md:left-[-12px]" />
        <span aria-hidden="true" className="absolute -top-3 -right-3 h-6 w-6 rounded-full bg-surface-primary md:-bottom-3 md:right-auto md:left-[-12px] md:top-auto" />
        {qr ? <img src={qr} alt={`QR code for ticket ${ticket.code}`} width={176} height={176} className="rounded-2xl bg-white p-2.5" /> : <div className="h-[176px] w-[176px] animate-pulse rounded-2xl bg-white/10" aria-hidden="true" />}
        <p className="font-mono text-base font-bold tracking-[0.15em] text-text-primary">{ticket.code}</p>
        <p className="text-center text-[11px] font-bold uppercase tracking-widest text-text-muted">Scan at the door · One entry</p>
        {qr && (
          <a href={qr} download={`${ticket.code}.png`} className="inline-flex min-h-11 items-center gap-2 text-xs font-bold uppercase tracking-widest text-text-secondary hover:text-brand print:hidden">
            <Download className="h-4 w-4" aria-hidden="true" /> Save QR
          </a>
        )}
      </div>
    </li>
  );
}
