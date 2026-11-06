/* Issued Tickets */
// The tickets a buyer now holds, each with its QR code for the door.
import { useEffect, useState } from "react";
import { CalendarPlus, CircleCheck, Download, Printer } from "lucide-react";

import { qrDataUrl } from "@/utils/qr";
import { downloadCalendar, ticketWhen } from "@/utils/tickets";

function TicketPass({ ticket, event }) {
  const [qr, setQr] = useState("");
  useEffect(() => {
    let alive = true;
    qrDataUrl(ticket.code, 360).then((url) => alive && setQr(url));
    return () => { alive = false; };
  }, [ticket.code]);
  const when = ticketWhen(event.startsAt);

  return (
    <li className="ticket-pass flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-surface-card p-5 text-center break-inside-avoid">
      <p className="text-xs font-bold uppercase tracking-widest text-brand">{ticket.typeName}</p>
      <p className="text-subheading text-text-primary">{event.title}</p>
      {qr ? <img src={qr} alt={`QR code for ticket ${ticket.code}`} width={180} height={180} className="rounded-xl bg-white p-2" /> : <div className="h-[180px] w-[180px] animate-pulse rounded-xl bg-white/10" aria-hidden="true" />}
      <p className="font-mono text-lg font-bold tracking-wider text-text-primary">{ticket.code}</p>
      {when && <p className="text-small text-text-secondary">{when}</p>}
      {event.venue && <p className="text-small text-text-muted">{event.venue}</p>}
      {qr && (
        <a href={qr} download={`${ticket.code}.png`} className="inline-flex min-h-11 items-center gap-2 text-xs font-bold uppercase tracking-widest text-text-secondary hover:text-brand print:hidden">
          <Download className="h-4 w-4" aria-hidden="true" /> Save QR
        </a>
      )}
    </li>
  );
}

export default function IssuedTickets({ tickets, event, emailed = true }) {
  return (
    <section aria-labelledby="your-tickets" className="rounded-3xl border border-success/30 bg-success/5 p-5 sm:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="your-tickets" className="flex items-center gap-2 text-heading text-text-primary">
            <CircleCheck className="h-6 w-6 text-success" aria-hidden="true" /> You're in!
          </h2>
          <p className="mt-2 text-small text-text-secondary">
            {tickets.length === 1 ? "Here is your ticket." : `Here are your ${tickets.length} tickets.`} Show the QR code (or say the code) at the door.
            {emailed && " We also emailed them to you."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
        {event.startsAt && (
          <button type="button" onClick={() => downloadCalendar(event)} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-white/15 px-4 text-xs font-bold uppercase tracking-widest text-text-primary hover:border-brand">
            <CalendarPlus className="h-4 w-4" aria-hidden="true" /> Add to calendar
          </button>
        )}
        <button type="button" onClick={() => window.print()} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-white/15 px-4 text-xs font-bold uppercase tracking-widest text-text-primary hover:border-brand print:hidden">
          <Printer className="h-4 w-4" aria-hidden="true" /> Print
        </button>
        </div>
      </div>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {tickets.map((t) => <TicketPass key={t.code} ticket={t} event={event} />)}
      </ul>
    </section>
  );
}
