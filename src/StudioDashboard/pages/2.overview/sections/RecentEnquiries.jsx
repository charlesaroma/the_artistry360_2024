/* Recent Enquiries */
// The newest messages from the public contact form. Replying by email marks
// one read, which updates the unread count.
import { Mail } from "lucide-react";

import Panel from "@/StudioDashboard/components/Panel";
import { useEnquiryRead } from "@/store/tanstackStore/queries/admin";

// A short relative time, e.g. "12 min ago" or "Yesterday".
const ago = (iso) => {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? "Yesterday" : `${days} days ago`;
};

export default function RecentEnquiries({ items }) {
  const markRead = useEnquiryRead();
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
                </p>
                <p className="mt-1 line-clamp-2 text-xs text-text-muted">{q.message}</p>
                <p className="mt-1 text-xs text-text-muted">{q.email} · {ago(q.receivedAt)}</p>
              </div>
              <a
                href={`mailto:${q.email}?subject=${encodeURIComponent(`Re: ${q.subject}`)}`}
                // Opening a reply marks it read; the mail app does the rest.
                onClick={() => !q.read && markRead(q.id)}
                className="flex min-h-11 shrink-0 items-center gap-2 rounded-xl border border-border-subtle px-3 text-xs font-bold text-text-primary hover:bg-surface-card"
              >
                <Mail className="h-4 w-4" aria-hidden="true" /> Reply
              </a>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
