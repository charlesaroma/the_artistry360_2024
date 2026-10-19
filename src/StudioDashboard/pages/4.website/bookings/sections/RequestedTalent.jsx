/* Requested Talent */
import { Link } from "react-router-dom";
import { ExternalLink, Mail, Phone } from "lucide-react";

import StudioSelect from "@/StudioDashboard/components/StudioSelect";
import { cn } from "@/utils/cn";
import { availabilityOf } from "@/utils/talent";
import { TALENT_OUTCOMES } from "./bookingStatus";

/**
 * Each talent the guest asked for, with the private record staff need to
 * check them (full name, contacts, availability), and their own outcome:
 * one request can end with two confirmed and one unavailable.
 */
export default function RequestedTalent({ booking, roster, busy, onOutcome }) {
  const byId = new Map(roster.map((t) => [t.talentId, t]));
  return (
    <ul className="flex flex-col gap-2">
      {booking.talentIds.map((id) => {
        const t = byId.get(id);
        const availability = t && availabilityOf(t.availability);
        return (
          <li key={id} className="flex flex-col gap-3 rounded-xl border border-border-default p-3 sm:flex-row sm:items-center">
            <span className="flex min-w-0 flex-1 items-center gap-3">
              {t?.profileImg ? <img src={t.profileImg} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" /> : <span className="h-12 w-12 shrink-0 rounded-lg bg-surface-card" />}
              <span className="min-w-0">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-brand">{id}</span>
                  <span className="truncate text-sm font-semibold text-text-primary">{t ? `${t.firstName} ${t.lastName}`.trim() : "No longer on the roster"}</span>
                </span>
                {/* Role, availability, and a warning if they are off the website. */}
                {t && (
                  <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    <span className="text-text-muted">{t.primaryRole}</span>
                    <span className={cn("rounded-full border px-2 py-0.5 font-bold", availability.chip)}>{availability.label}</span>
                    {!t.published && <span className="font-bold text-warning">Off the website</span>}
                  </span>
                )}
                {/* Private contacts, for staff to check availability. */}
                {t && (t.phone || t.email) && (
                  <span className="mt-1 flex flex-wrap gap-x-3 text-xs">
                    {t.phone && <a href={`tel:${t.phone.replace(/[^+\d]/g, "")}`} className="inline-flex items-center gap-1 text-text-secondary hover:text-brand"><Phone className="h-3 w-3" aria-hidden="true" />{t.phone}</a>}
                    {t.email && <a href={`mailto:${t.email}`} className="inline-flex items-center gap-1 text-text-secondary hover:text-brand"><Mail className="h-3 w-3" aria-hidden="true" />{t.email}</a>}
                  </span>
                )}
              </span>
            </span>
            <span className="flex items-center gap-2">
              {/* This talent's own outcome; no outcome yet reads as Pending. */}
              <StudioSelect
                aria-label={`Outcome for ${id}`}
                value={booking.talentOutcomes?.[id] ?? "pending"}
                disabled={busy}
                onChange={(e) => onOutcome(id, e.target.value)}
                wrapperClassName="w-36"
                className="py-2 text-xs"
              >
                {TALENT_OUTCOMES.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </StudioSelect>
              {/* Opens their record in Talent (?open= opens the form on arrival). */}
              {t && (
                <Link to={`/studio/talent?open=${id}`} aria-label={`Open ${id} in Talent`} className="grid h-11 w-11 place-items-center rounded-xl text-text-muted hover:bg-white/8 hover:text-text-primary">
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
