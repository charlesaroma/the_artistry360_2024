/* Notifications Menu */
// The bell: what arrived that needs someone, for this staff member
// (store/tanstackStore/services/studio/inboxApi.ts). Opening one marks it read
// and goes to its page.
import { useCallback, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell } from "lucide-react";

import { cn } from "@/utils/cn";
import { timeAgo } from "@/utils/format";
import { useInbox, useMarkInboxRead } from "@/store/tanstackStore/queries/admin";
import { useClickOutside } from "@/StudioDashboard/lib/useClickOutside";

export default function NotificationsMenu() {
  const [open, setOpen] = useState(false);
  const { data, isPending, isError } = useInbox();
  const markRead = useMarkInboxRead();
  const navigate = useNavigate();
  const ref = useRef(null);
  const close = useCallback(() => setOpen(false), []);
  useClickOutside(ref, close, open);

  const items = data?.items ?? [];
  const unread = data?.unread ?? 0;

  const openOne = (n) => {
    if (!n.read) markRead.mutate([n.id]);
    close();
    navigate(n.path);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
        className="relative grid h-11 w-11 cursor-pointer place-items-center text-text-muted hover:text-text-primary"
      >
        <Bell className="h-5 w-5" aria-hidden="true" />
        {/* Unread Badge */}
        {unread > 0 && (
          <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-xs font-bold text-surface-primary">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-border-subtle bg-surface-elevated shadow-2xl">
          <h4 className="border-b border-border-subtle px-4 py-3 text-sm font-bold text-text-primary">Notifications</h4>
          {isPending ? (
            <p className="px-4 py-6 text-center text-sm text-text-muted">Loading…</p>
          ) : isError ? (
            <p className="px-4 py-6 text-center text-sm text-text-muted">Your notifications didn't load. Try again in a moment.</p>
          ) : items.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-text-muted">Nothing yet. New messages, bookings and requests show here.</p>
          ) : (
            <ul className="max-h-80 overflow-y-auto">
              {items.map((n) => (
                <li key={n.id} className="border-b border-border-subtle last:border-b-0">
                  <button
                    type="button"
                    onClick={() => openOne(n)}
                    className={cn("flex w-full cursor-pointer flex-col gap-0.5 px-4 py-3 text-left hover:bg-white/5", !n.read && "bg-brand/5")}
                  >
                    <span className="flex items-start gap-2 text-sm text-text-primary">
                      {!n.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand" aria-label="Unread" />}
                      <span className={cn(!n.read && "font-semibold")}>{n.title}</span>
                    </span>
                    {n.body && <span className="text-xs text-text-secondary">{n.body}</span>}
                    <span className="text-xs text-text-muted">{timeAgo(n.createdAt)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {unread > 0 && (
            <button
              type="button"
              onClick={() => markRead.mutate(undefined)}
              disabled={markRead.isPending}
              className="w-full cursor-pointer border-t border-border-subtle px-4 py-3 text-center text-xs font-bold text-brand hover:underline disabled:opacity-60"
            >
              Mark all as read
            </button>
          )}
          <Link
            to="/studio/notifications"
            onClick={close}
            className="block border-t border-border-subtle px-4 py-3 text-center text-xs font-bold text-text-secondary hover:bg-white/5 hover:text-text-primary"
          >
            See all notifications
          </Link>
        </div>
      )}
    </div>
  );
}
