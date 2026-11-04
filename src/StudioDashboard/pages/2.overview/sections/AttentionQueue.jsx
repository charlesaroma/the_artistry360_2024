/* Needs Attention */
import { Link } from "react-router-dom";
import { ArrowRight, CircleCheck } from "lucide-react";

import Panel from "@/StudioDashboard/components/Panel";

/** Everything waiting on a person, most urgent first. Zero-count items hide. */
export default function AttentionQueue({ queues, streaming }) {
  const items = [
    { n: streaming.failed.length, label: ["upload failed", "uploads failed"], hint: "Re-upload the video", to: "/studio/streaming", tone: "bg-danger" },
    { n: queues.organisersPending, label: ["organiser request to review", "organiser requests to review"], hint: "Review within 24–48 h", to: "/studio/voting/requests", tone: "bg-warning" },
    { n: queues.campaignsPendingReview, label: ["campaign pending review", "campaigns pending review"], hint: "Invisible until published", to: "/studio/voting/campaigns?status=draft", tone: "bg-warning" },
    { n: queues.payoutsDue, label: ["organiser payout due", "organiser payouts due"], hint: "Within 14 business days of close", to: "/studio/voting/revenue", tone: "bg-warning" },
    // Finance and Super Admins only: the server sends false to everyone else.
    { n: queues.maintenanceDue ? 1 : 0, label: ["system maintenance payout due", "system maintenance payouts due"], hint: "The balance has reached its payout amount", to: "/studio/maintenance", tone: "bg-warning" },
    { n: queues.enquiriesUnread, label: ["unread enquiry", "unread enquiries"], hint: "From the contact form; reply below", to: null, tone: "bg-info" },
    { n: streaming.draftsWithoutVideo.length, label: ["draft with no video", "drafts with no video"], hint: "Finish or delete them", to: "/studio/streaming", tone: "bg-text-muted" },
    { n: streaming.inPipeline, label: ["video uploading or processing", "videos uploading or processing"], hint: "They go live when ready", to: "/studio/streaming", tone: "bg-brand" },
  // Drop empty items, then pick the singular or plural label.
  ].filter((i) => i.n > 0).map((i) => ({ ...i, label: i.n === 1 ? i.label[0] : i.label[1] }));

  return (
    <Panel title="Needs attention" className="h-full">
      {items.length ? (
        <ul className="-my-2 divide-y divide-border-default">
          {items.map((i) => {
            // Same row content whether it links somewhere or not.
            const row = (
              <>
                <span className={`h-2 w-2 shrink-0 rounded-full ${i.tone}`} aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm text-text-primary"><strong className="tabular-nums">{i.n}</strong> {i.label}</span>
                  <span className="block text-xs text-text-muted">{i.hint}</span>
                </span>
                {i.to && <ArrowRight className="h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />}
              </>
            );
            return (
              <li key={i.label}>
                {/* Enquiries have no page to open; they are answered in Recent enquiries below. */}
                {i.to ? (
                  <Link to={i.to} className="flex min-h-14 items-center gap-3 py-2 hover:text-brand">{row}</Link>
                ) : (
                  <div className="flex min-h-14 items-center gap-3 py-2">{row}</div>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="flex items-center gap-2 text-sm text-success"><CircleCheck className="h-4 w-4" aria-hidden="true" /> All clear.</p>
      )}
    </Panel>
  );
}
