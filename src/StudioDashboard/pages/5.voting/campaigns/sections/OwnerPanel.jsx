/* Owner Panel */
// For a campaign a partner runs from /organizer: who owns it, and the
// admin's safety net, taking it off /voting with a reason (the organiser sees
// it and can't republish) or putting it back.
import { useState } from "react";
import { Link } from "react-router-dom";
import { Handshake, ShieldAlert } from "lucide-react";

import Button from "@/components/ui/Button";
import { useCampaignTakeDown } from "@/store/tanstackStore/queries/admin";

export default function OwnerPanel({ campaign }) {
  const { takeDown, restore, busy } = useCampaignTakeDown();
  const [reason, setReason] = useState("");
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  if (!campaign.organizerId) return null;

  const run = async (action) => {
    setError("");
    try {
      await action();
      setOpen(false);
      setReason("");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-border-subtle p-4">
      <p className="flex items-center gap-2 text-sm text-text-secondary">
        <Handshake className="h-4 w-4 text-brand" aria-hidden="true" />
        Run by <strong className="text-text-primary">{campaign.organizer}</strong> from their organiser dashboard.
        <Link to="/studio/voting/organisers" className="ml-auto text-xs font-bold text-brand hover:underline">Organisers</Link>
      </p>
      {campaign.takenDown ? (
        <div className="flex flex-col gap-3 rounded-xl border border-danger/30 bg-danger/10 p-3 text-sm text-danger">
          <span className="flex items-start gap-2"><ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> Taken down: {campaign.takenDown.reason}</span>
          <Button variant="ghost" onClick={() => run(() => restore(campaign.id))} loading={busy} className="btn-sm self-start">Restore to /voting</Button>
        </div>
      ) : campaign.publishStatus === "published" ? (
        open ? (
          <div className="flex flex-col gap-2">
            <label htmlFor="takedown-reason" className="text-xs font-bold uppercase tracking-widest text-text-secondary">Why? The organiser sees this</label>
            <textarea id="takedown-reason" rows={2} value={reason} onChange={(e) => setReason(e.target.value)} className="input rounded-xl" placeholder="e.g. A contestant's photo breaks the community rules." />
            <div className="flex gap-2">
              <Button variant="danger" onClick={() => run(() => takeDown(campaign.id, reason))} loading={busy} disabled={!reason.trim()} className="btn-sm">Take it down</Button>
              <Button variant="ghost" onClick={() => setOpen(false)} className="btn-sm">Cancel</Button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setOpen(true)} className="flex min-h-10 items-center gap-2 self-start text-sm font-bold text-danger hover:underline">
            <ShieldAlert className="h-4 w-4" aria-hidden="true" /> Take down from /voting
          </button>
        )
      ) : null}
      {error && <p role="alert" className="text-sm font-semibold text-danger">{error}</p>}
    </section>
  );
}
