/* Studio Notifications */
// Everything the bell shows, as a page: what arrived that needs someone, newest first and grouped by day.
// The data is the bell's own (`useInbox`): the server pushes new ones, and opening or clearing one here updates
// the bell and the sidebar count at once. The server keeps no delete or archive, so the page only reads and
// marks as read.
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCheck } from "lucide-react";

import PageHeader from "@/components/dashboard/PageHeader";
import Button from "@/components/ui/Button";
import { useInbox, useMarkInboxRead } from "@/store/tanstackStore/queries/admin";
import { cn } from "@/utils/cn";
import NotificationRow from "./sections/NotificationRow";
import { FeedEmpty, FeedError, FeedSkeleton } from "./sections/NotificationStates";
import { typeOf } from "./sections/notificationTypes";

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
const DAY = 24 * 60 * 60 * 1000;

/** "Today", "Yesterday" or "Earlier", by the viewer's own calendar day. */
function groupOf(iso, today) {
  const day = startOfDay(new Date(iso));
  if (day >= today) return "Today";
  if (day >= today - DAY) return "Yesterday";
  return "Earlier";
}
const GROUPS = ["Today", "Yesterday", "Earlier"];

function Chip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "min-h-11 cursor-pointer rounded-full border px-4 text-xs font-bold uppercase tracking-widest transition-[background-color,border-color,color,transform] duration-200 focus-visible:outline-2 focus-visible:outline-brand active:scale-[0.97]",
        active ? "border-brand bg-brand text-surface-primary" : "border-border-subtle text-text-secondary hover:border-brand/40 hover:text-text-primary",
      )}
    >
      {children}
    </button>
  );
}

export default function StudioNotifications() {
  const { data, isPending, isError, refetch, isRefetching } = useInbox();
  const markRead = useMarkInboxRead();
  const navigate = useNavigate();
  const [status, setStatus] = useState("all"); // all | unread
  const [type, setType] = useState("all"); // all | an event key

  const items = useMemo(() => data?.items ?? [], [data]);
  const unread = data?.unread ?? 0;

  // Only the kinds that are actually here become filters.
  const kinds = useMemo(() => [...new Set(items.map((n) => n.event))], [items]);
  const shown = useMemo(
    () => items.filter((n) => (status === "all" || !n.read) && (type === "all" || n.event === type)).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [items, status, type],
  );
  const groups = useMemo(() => {
    const today = startOfDay(new Date());
    return GROUPS.map((name) => ({ name, rows: shown.filter((n) => groupOf(n.createdAt, today) === name) })).filter((g) => g.rows.length > 0);
  }, [shown]);

  const open = (n) => {
    if (!n.read) markRead.mutate([n.id]);
    navigate(n.path);
  };
  const filtered = status !== "all" || type !== "all";
  const reset = () => { setStatus("all"); setType("all"); };

  let index = 0;
  return (
    <div className="mx-auto w-full max-w-4xl">
      <PageHeader title="Notifications" description="Messages, bookings, requests and payouts that need someone, newest first.">
        <Button variant="ghost" onClick={() => markRead.mutate(undefined)} loading={markRead.isPending && !markRead.variables} disabled={unread === 0 || markRead.isPending}>
          <CheckCheck className="h-4 w-4" aria-hidden="true" /> Mark all as read
        </Button>
      </PageHeader>

      {!isError && (
        <div className="mb-5 flex flex-col gap-4">
          <p role="status" className="text-sm text-text-muted">
            <span className="font-mono text-lg font-bold tabular-nums text-text-primary">{unread}</span> unread
            <span aria-hidden="true"> · </span>
            <span className="font-mono tabular-nums">{items.length}</span> in total
          </p>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter notifications">
            <Chip active={status === "all"} onClick={() => setStatus("all")}>All</Chip>
            <Chip active={status === "unread"} onClick={() => setStatus("unread")}>Unread</Chip>
            {kinds.length > 1 && <span className="mx-1 hidden h-6 w-px bg-border-subtle sm:block" aria-hidden="true" />}
            {kinds.length > 1 && kinds.map((k) => (
              <Chip key={k} active={type === k} onClick={() => setType(type === k ? "all" : k)}>{typeOf(k).label}</Chip>
            ))}
          </div>
        </div>
      )}

      {isPending ? (
        <FeedSkeleton />
      ) : isError ? (
        <FeedError onRetry={() => refetch()} retrying={isRefetching} />
      ) : groups.length === 0 ? (
        <FeedEmpty filtered={filtered} onReset={reset} />
      ) : (
        <div className="flex flex-col gap-7">
          {groups.map((g) => (
            <section key={g.name} aria-labelledby={`notif-${g.name}`}>
              <h2 id={`notif-${g.name}`} className="mb-2 px-1 text-xs font-bold uppercase tracking-[0.18em] text-text-muted">{g.name}</h2>
              <ul className="divide-y divide-border-subtle overflow-hidden rounded-2xl border border-border-subtle bg-surface-card">
                {g.rows.map((n) => (
                  <NotificationRow key={n.id} notification={n} index={index++} busy={markRead.isPending} onOpen={open} onMarkRead={(row) => markRead.mutate([row.id])} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
