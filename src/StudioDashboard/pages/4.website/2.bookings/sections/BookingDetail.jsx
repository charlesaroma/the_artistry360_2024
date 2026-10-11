/* Booking Detail */
import { Mail, Phone } from "lucide-react";

import StudioSelect from "@/StudioDashboard/components/StudioSelect";
import { BOOKING_STATUSES, formatReceived } from "./bookingStatus";

/** Everything a guest sent, the talents with photos, and the status control. */
export default function BookingDetail({ booking, talent, onStatus, busy }) {
  const byId = new Map(talent.map((t) => [t.talentId, t]));
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-text-muted">Received {formatReceived(booking.createdAt)} · {booking.id}</p>
        <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-text-muted">
          Status
          <StudioSelect value={booking.status} disabled={busy} onChange={(e) => onStatus(e.target.value)} wrapperClassName="w-auto" className="py-2 text-xs normal-case tracking-normal">
            {BOOKING_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </StudioSelect>
        </label>
      </div>

      <section className="grid grid-cols-1 gap-3 rounded-2xl border border-border-default p-4 sm:grid-cols-2">
        <div>
          <p className="text-base font-bold text-text-primary">{booking.name}</p>
          {booking.organisation && <p className="text-sm text-text-muted">{booking.organisation}</p>}
        </div>
        <div className="flex flex-col gap-1.5 text-sm">
          {booking.email && <a href={`mailto:${booking.email}`} className="inline-flex items-center gap-2 text-brand hover:underline"><Mail className="h-4 w-4" aria-hidden="true" />{booking.email}</a>}
          {booking.phone && <a href={`tel:${booking.phone.replace(/[^+\d]/g, "")}`} className="inline-flex items-center gap-2 text-brand hover:underline"><Phone className="h-4 w-4" aria-hidden="true" />{booking.phone}</a>}
        </div>
      </section>

      <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
        <div><dt className="text-xs font-bold uppercase tracking-widest text-text-muted">Project</dt><dd className="mt-1 text-text-primary">{booking.projectType}</dd></div>
        <div><dt className="text-xs font-bold uppercase tracking-widest text-text-muted">Dates</dt><dd className="mt-1 text-text-primary">{booking.dates || "Not given"}</dd></div>
        <div className="sm:col-span-2"><dt className="text-xs font-bold uppercase tracking-widest text-text-muted">Message</dt><dd className="mt-1 whitespace-pre-line text-text-secondary">{booking.message}</dd></div>
      </dl>

      <section>
        <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-text-muted">Talent requested ({booking.talentIds.length})</h3>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {booking.talentIds.map((id) => (
            <li key={id} className="flex items-center gap-3 rounded-xl border border-border-default p-2">
              {byId.get(id) && <img src={byId.get(id).profileImg} alt="" className="h-10 w-10 rounded-lg object-cover" />}
              <span className="min-w-0">
                <span className="block font-mono text-xs font-bold text-brand">{id}</span>
                <span className="block truncate text-xs text-text-secondary">{byId.get(id)?.firstName}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
