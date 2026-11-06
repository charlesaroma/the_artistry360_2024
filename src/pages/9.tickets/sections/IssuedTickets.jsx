/* Issued Tickets */
// The tickets a buyer now holds, each with its QR code for the door, then the receipt.
import { CalendarPlus, CircleCheck, Printer } from "lucide-react";

import { downloadCalendar } from "@/utils/tickets";
import Receipt from "./Receipt";
import TicketPass from "./TicketPass";

export default function IssuedTickets({ tickets, event, receipt, emailed = true }) {
  return (
    <section aria-labelledby="your-tickets" className="flex flex-col gap-6 rounded-[2rem] border border-success/30 p-5 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id="your-tickets" className="flex items-center gap-2 text-heading text-text-primary">
            <CircleCheck className="h-6 w-6 text-success" aria-hidden="true" /> You're in!
          </h2>
          <p className="mt-2 max-w-lg text-small text-text-secondary">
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
          <button type="button" onClick={() => window.print()} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-white/15 px-4 text-xs font-bold uppercase tracking-widest text-text-primary hover:border-brand">
            <Printer className="h-4 w-4" aria-hidden="true" /> Print or save PDF
          </button>
        </div>
      </div>
      <ul className="grid grid-cols-1 gap-5">
        {tickets.map((t, i) => <TicketPass key={t.code} ticket={t} event={event} holder={receipt?.buyerName} number={i + 1} total={tickets.length} index={i} />)}
      </ul>
      <Receipt tickets={tickets} event={event} receipt={receipt} />
    </section>
  );
}
