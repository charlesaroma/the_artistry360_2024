/* Recent Enquiries */
// The newest messages from the public contact form. Reply opens the message
// in full and sends the answer by email from the Studio, which marks it read
// and updates the unread count.
import { useState } from "react";
import { Mail } from "lucide-react";

import Panel from "@/StudioDashboard/components/Panel";
import { timeAgo } from "@/utils/format";
import EnquiryReplyDialog from "./EnquiryReplyDialog";

export default function RecentEnquiries({ items }) {
  // Kept by id so the dialog shows fresh replies after the list refetches.
  const [openId, setOpenId] = useState(null);
  const open = items.find((q) => q.id === openId);
  return (
    <Panel title="Recent enquiries" className="h-full">
      {items.length === 0 ? (
        <p className="text-sm text-text-muted">No messages yet.</p>
      ) : (
        <ul className="-mx-5 divide-y divide-border-default md:-mx-6">
          {items.map((q) => (
            <li key={q.id} className="flex items-start gap-3 px-5 py-3 md:px-6">
              {/* Unread dot, named for screen readers; read ones keep the space so rows stay aligned. */}
              <span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${q.read ? "bg-transparent" : "bg-brand"}`} aria-label={q.read ? undefined : "Unread"} />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
                  <span className={q.read ? "text-text-secondary" : "font-semibold text-text-primary"}>{q.name}</span>
                  <span className="rounded-full border border-brand/20 bg-brand/10 px-2 py-0.5 text-xs font-bold text-brand">{q.subject}</span>
                  {q.replies?.length > 0 && <span className="text-xs font-semibold text-success">Replied</span>}
                </p>
                <p className="mt-1 line-clamp-2 text-xs text-text-muted">{q.message}</p>
                <p className="mt-1 text-xs text-text-muted">{q.email} · {timeAgo(q.receivedAt)}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpenId(q.id)}
                aria-label={`Reply to ${q.name}`}
                className="flex min-h-11 shrink-0 items-center gap-2 rounded-xl border border-border-subtle px-3 text-xs font-bold text-text-primary hover:bg-surface-card"
              >
                <Mail className="h-4 w-4" aria-hidden="true" /> Reply
              </button>
            </li>
          ))}
        </ul>
      )}
      {open && <EnquiryReplyDialog enquiry={open} onClose={() => setOpenId(null)} />}
    </Panel>
  );
}
