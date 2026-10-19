/* Notifications Menu */
import { useCallback, useRef, useState } from "react";
import { Bell } from "lucide-react";

import { cn } from "@/utils/cn";
import { STUDIO_NOTIFICATIONS } from "@/StudioDashboard/lib/constants";
import { useClickOutside } from "@/StudioDashboard/lib/useClickOutside";

export default function NotificationsMenu() {
  const [open, setOpen] = useState(false);
  // Fixed sample notifications for now; read state lives only in this menu.
  const [items, setItems] = useState(STUDIO_NOTIFICATIONS);
  const ref = useRef(null);
  const close = useCallback(() => setOpen(false), []);
  useClickOutside(ref, close, open);

  const unread = items.filter((n) => !n.read).length;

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
          <span className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-brand text-xs font-bold text-surface-primary">
            {unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-xl border border-border-subtle bg-surface-elevated shadow-2xl">
          <h4 className="border-b border-border-subtle px-4 py-3 text-sm font-bold text-text-primary">Notifications</h4>
          <ul className="max-h-64 overflow-y-auto">
            {items.map((n) => (
              <li key={n.id} className={cn("border-b border-border-subtle px-4 py-3 last:border-b-0", !n.read && "bg-brand/5")}>
                <p className="text-sm text-text-primary">{n.text}</p>
                <span className="text-xs text-text-muted">{n.time}</span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setItems((all) => all.map((n) => ({ ...n, read: true })))}
            className="w-full cursor-pointer border-t border-border-subtle px-4 py-3 text-center text-xs font-bold text-brand hover:underline"
          >
            Mark all as read
          </button>
        </div>
      )}
    </div>
  );
}
