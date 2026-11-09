/* Organiser Requests */
import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, ChevronDown, LoaderCircle, Mail, MessageCircle, Phone, RotateCcw, X } from "lucide-react";

const when = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const waLink = (phone) => `https://wa.me/${phone.replace(/[^\d]/g, "")}`;

const STATUS = {
  approved: "bg-success-muted text-success border-success/20",
  declined: "bg-surface-card text-text-muted border-border-subtle",
};

/**
 * Requests from the public "Run a campaign" page. Organisers have no
 * accounts: the team calls them, then "Approve & set up" opens Create
 * a draft campaign pre-filled. Live, the server emails the organiser either way.
 */
export default function OrganiserRequests({ requests, onApprove, onDecline, onReopen, workingId = null }) {
  const [showReviewed, setShowReviewed] = useState(true);
  const pending = requests.filter((r) => r.status === "pending");
  const reviewed = requests.filter((r) => r.status !== "pending");

  return (
    <section id="organiser-requests" aria-labelledby="organiser-requests-title" className="mb-10 scroll-mt-28">
      <div className="mb-4 flex items-center gap-3">
        <h3 id="organiser-requests-title" className="text-sm font-bold uppercase tracking-widest text-text-primary">Organiser requests</h3>
        {pending.length > 0 && <span className="rounded-full bg-warning px-2.5 py-0.5 text-xs font-bold text-surface-primary">{pending.length} new</span>}
      </div>

      {pending.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border-subtle p-6 text-center text-sm text-text-muted">No new requests. They arrive from the public “Run a campaign” page.</p>
      ) : (
        <ul className="grid gap-4 xl:grid-cols-2">
          {pending.map((r) => (
            <li key={r.id} className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-surface-card p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="truncate text-base font-bold text-text-primary">{r.orgName}</p>
                  <p className="text-sm text-text-secondary">{r.campaignName || r.campaignType}{r.campaignName && <span className="text-text-muted"> · {r.campaignType}</span>}</p>
                </div>
                <span className="shrink-0 text-xs text-text-muted">{when(r.submittedAt)}</span>
              </div>

              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div><dt className="text-xs uppercase tracking-widest text-text-muted">Contestants</dt><dd className="text-text-primary">{r.contestants}</dd></div>
                <div><dt className="text-xs uppercase tracking-widest text-text-muted">Start</dt><dd className="text-text-primary">{r.start}</dd></div>
              </dl>
              {r.description && <p className="text-sm leading-relaxed text-text-secondary">{r.description}</p>}

              <div className="flex flex-wrap items-center gap-2 border-t border-border-subtle pt-4 text-sm">
                <span className="mr-auto font-semibold text-text-primary">{r.contactName}</span>
                <a href={`tel:${r.phone}`} aria-label={`Call ${r.contactName}`} className="grid h-9 w-9 place-items-center rounded-lg border border-border-subtle text-text-secondary transition-colors hover:border-brand/40 hover:text-brand"><Phone className="h-4 w-4" aria-hidden="true" /></a>
                <a href={waLink(r.phone)} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${r.contactName}`} className="grid h-9 w-9 place-items-center rounded-lg border border-border-subtle text-text-secondary transition-colors hover:border-whatsapp/40 hover:text-whatsapp"><MessageCircle className="h-4 w-4" aria-hidden="true" /></a>
                <a href={`mailto:${r.email}`} aria-label={`Email ${r.contactName}`} className="grid h-9 w-9 place-items-center rounded-lg border border-border-subtle text-text-secondary transition-colors hover:border-brand/40 hover:text-brand"><Mail className="h-4 w-4" aria-hidden="true" /></a>
              </div>

              <div className="flex gap-2">
                <button type="button" onClick={() => onApprove(r)} disabled={workingId !== null} aria-busy={workingId === r.id || undefined} className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-success px-4 py-2.5 text-sm font-bold text-surface-primary transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60">
                  {workingId === r.id ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Check className="h-4 w-4" aria-hidden="true" />} {workingId === r.id ? "Setting up…" : "Approve & set up"}
                </button>
                <button type="button" onClick={() => onDecline(r)} disabled={workingId !== null} className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-border-subtle px-4 py-2.5 text-sm font-bold text-text-secondary transition-colors hover:border-danger/40 hover:text-danger disabled:cursor-not-allowed disabled:opacity-40">
                  <X className="h-4 w-4" aria-hidden="true" /> Decline
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {reviewed.length > 0 && (
        <div className="mt-4">
          <button type="button" onClick={() => setShowReviewed((v) => !v)} aria-expanded={showReviewed} className="flex min-h-10 cursor-pointer items-center gap-2 text-xs font-bold uppercase tracking-widest text-text-muted transition-colors hover:text-text-primary">
            <ChevronDown className={`h-4 w-4 transition-transform ${showReviewed ? "rotate-180" : ""}`} aria-hidden="true" />
            Reviewed ({reviewed.length})
          </button>
          {showReviewed && (
            <ul className="mt-2 divide-y divide-border-subtle rounded-2xl border border-border-subtle bg-surface-card">
              {reviewed.map((r) => (
                <li key={r.id} className="flex items-center gap-3 px-5 py-3 text-sm">
                  <span className="min-w-0 flex-1 truncate text-text-primary">{r.orgName} <span className="text-text-muted">· {r.campaignName || r.campaignType}</span></span>
                  <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase tracking-widest ${STATUS[r.status]}`}>{r.status}</span>
                  {r.status === "approved" && r.campaignId && (
                    <Link to={`/studio/voting/campaigns?open=${r.campaignId}`} className="flex min-h-11 items-center rounded-lg px-3 text-xs font-bold text-brand hover:bg-brand/10">
                      Open campaign
                    </Link>
                  )}
                  {r.status === "declined" && (
                    <button type="button" onClick={() => onReopen(r)} disabled={workingId !== null} aria-label={`Reopen ${r.orgName}`} className="grid h-11 w-11 cursor-pointer place-items-center rounded-lg text-text-muted transition-colors hover:bg-white/5 hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-40">
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
