/* Booking Detail */
import { FileDown } from "lucide-react";

import StudioSelect from "@/StudioDashboard/components/StudioSelect";
import BookingActivity from "./BookingActivity";
import { BOOKING_STATUSES, formatReceived } from "./bookingStatus";
import ReplyActions from "./ReplyActions";
import RequestedTalent from "./RequestedTalent";

const Heading = ({ children }) => <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-text-muted">{children}</h3>;

/**
 * One request, in the order staff work it: who asked and how to reply,
 * what for, each talent with their own outcome, then the history and notes.
 */
export default function BookingDetail({ booking, roster, names, busy, noteBusy, onUpdate, onNote, onExport }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-text-muted"><span className="font-mono font-bold text-brand">{booking.reference}</span> · received {formatReceived(booking.createdAt)}</p>
        <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-text-muted">
          Status
          <StudioSelect value={booking.status} disabled={busy} onChange={(e) => onUpdate({ status: e.target.value })} wrapperClassName="w-auto" className="py-2 text-xs normal-case tracking-normal">
            {BOOKING_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </StudioSelect>
        </label>
      </div>

      <section className="flex flex-col gap-3 rounded-2xl border border-border-default p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-base font-bold text-text-primary">{booking.name}</p>
            <p className="text-sm text-text-muted">{[booking.organisation, booking.email, booking.phone].filter(Boolean).join(" · ")}</p>
          </div>
          {/* This guest's requests only (matched by email or phone), never the whole list. */}
          <button type="button" onClick={onExport} className="btn btn-ghost min-h-10 px-4"><FileDown className="h-4 w-4" aria-hidden="true" /> Export guest's requests</button>
        </div>
        <ReplyActions booking={booking} names={names} onReply={(via) => onUpdate({ via, ...(booking.status === "new" && { status: "contacted" }) })} />
      </section>

      <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
        <div><dt className="text-xs font-bold uppercase tracking-widest text-text-muted">Project</dt><dd className="mt-1 text-text-primary">{booking.projectType}</dd></div>
        <div><dt className="text-xs font-bold uppercase tracking-widest text-text-muted">Dates</dt><dd className="mt-1 text-text-primary">{booking.dates || "Not given"}</dd></div>
        <div className="sm:col-span-2"><dt className="text-xs font-bold uppercase tracking-widest text-text-muted">Message</dt><dd className="mt-1 whitespace-pre-line text-text-secondary">{booking.message || "No message."}</dd></div>
      </dl>

      <section>
        <Heading>Talent requested ({booking.talentIds.length})</Heading>
        <RequestedTalent booking={booking} roster={roster} busy={busy} onOutcome={(id, outcome) => onUpdate({ talentOutcomes: { [id]: outcome } })} />
      </section>

      <section>
        <Heading>History and notes</Heading>
        <BookingActivity activity={booking.activity} busy={noteBusy} onNote={onNote} />
      </section>
    </div>
  );
}
