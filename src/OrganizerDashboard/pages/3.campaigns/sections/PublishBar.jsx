/* Publish Bar */
import { useState } from "react";
import { ExternalLink, Rocket, TriangleAlert, Undo2 } from "lucide-react";

import Button from "@/components/ui/Button";
import { usePublishMyCampaign } from "@/store/tanstackStore/queries/organizer";
import SetupChecklist from "@/OrganizerDashboard/components/SetupChecklist";
import { stateOf } from "@/OrganizerDashboard/lib/campaignState";

/**
 * The one place a campaign goes live. A draft shows what's left and a
 * Publish button that waits for it; a scheduled one can go back to draft
 * until voting opens; a live one links to its public page.
 */
export default function PublishBar({ campaign: c }) {
  const { setPublished, busy } = usePublishMyCampaign(c.id);
  const [error, setError] = useState("");
  const state = stateOf(c);
  const run = async (published) => {
    setError("");
    try {
      await setPublished(published);
    } catch (err) {
      setError(err.message);
    }
  };

  if (state === "takenDown") {
    return (
      <p role="status" className="mb-8 flex items-start gap-3 rounded-2xl border border-danger/30 bg-danger/10 p-4 text-sm text-danger">
        <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span>The Artistry360 team took this campaign off the website: <strong>{c.takenDown.reason}</strong> Contact the team to put it back.</span>
      </p>
    );
  }

  return (
    <section className="mb-8 rounded-3xl border border-white/8 bg-surface-card/60 p-5 md:p-6">
      {state === "draft" ? (
        <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
          <SetupChecklist campaign={c} />
          <div className="flex flex-col gap-2 md:items-end">
            <Button onClick={() => run(true)} loading={busy} disabled={!c.ready}><Rocket className="h-4 w-4" aria-hidden="true" /> Publish</Button>
            <p className="text-xs text-text-muted md:text-right">{c.ready ? "It goes live on /voting straight away." : "Finish the steps to publish."}</p>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-text-secondary">
            {state === "scheduled" && "Published. Voting opens on the start date; until then you can still take it back to draft."}
            {state === "live" && "Live: people are voting now. Share it from the Promote tab."}
            {state === "ended" && "Voting has ended. Your results and payout are ready."}
          </p>
          <div className="flex flex-wrap gap-2">
            <a href={`/voting/${c.id}`} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm"><ExternalLink className="h-4 w-4" aria-hidden="true" /> View on the website</a>
            {state === "scheduled" && <Button variant="ghost" onClick={() => run(false)} loading={busy} className="btn-sm"><Undo2 className="h-4 w-4" aria-hidden="true" /> Back to draft</Button>}
          </div>
        </div>
      )}
      {error && <p role="alert" className="mt-4 text-sm font-semibold text-danger">{error}</p>}
    </section>
  );
}
