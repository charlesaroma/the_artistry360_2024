/* Needs Attention */
import { Link } from "react-router-dom";
import { ArrowRight, CircleCheck } from "lucide-react";

import Panel from "@/StudioDashboard/components/Panel";

/** Everything waiting on a person, most urgent first. Zero-count items hide. */
export default function AttentionQueue({ queues, streaming }) {
  const items = [
    { n: streaming.failed.length, label: "uploads failed", hint: "Re-upload the video", to: "/studio/streaming", tone: "bg-danger" },
    { n: queues.organisersPending, label: "organisers awaiting approval", hint: "Review within 24–48 h", to: "/studio/voting", tone: "bg-warning" },
    { n: queues.campaignsPendingReview, label: "campaigns pending review", hint: "Invisible until approved", to: "/studio/voting", tone: "bg-warning" },
    { n: queues.payoutsDue, label: "organiser payouts due", hint: "Within 14 business days of close", to: "/studio/voting", tone: "bg-warning" },
    { n: queues.enquiriesUnread, label: "unread enquiries", hint: "Inbox arrives with the backend", to: null, tone: "bg-info" },
    { n: streaming.draftsWithoutVideo.length, label: "drafts with no video", hint: "Finish or delete them", to: "/studio/streaming", tone: "bg-text-muted" },
    { n: streaming.inPipeline, label: "videos uploading or processing", hint: "They go live when ready", to: "/studio/streaming", tone: "bg-brand" },
  ].filter((i) => i.n > 0);

  return (
    <Panel title="Needs attention" className="h-full">
      {items.length ? (
        <ul className="-my-2 divide-y divide-border-default">
          {items.map((i) => {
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
