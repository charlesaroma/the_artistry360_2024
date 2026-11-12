/* Notification Row */
import { Check } from "lucide-react";

import { cn } from "@/utils/cn";
import { timeAgo } from "@/utils/format";
import { typeOf } from "./notificationTypes";

/**
 * One notification. The row is one button (mark read, then go to its page); "Mark read" beside it clears an unread
 * one without leaving. Unread rows carry a brand dot and a stronger title, so the state is never colour alone.
 */
export default function NotificationRow({ notification: n, index, busy, onOpen, onMarkRead }) {
  const { icon: Glyph, tone, label } = typeOf(n.event);
  return (
    <li style={{ "--i": Math.min(index, 8) }} className={cn("rise-in flex items-stretch gap-1 transition-colors", !n.read && "bg-brand/[0.04]")}>
      <button
        type="button"
        onClick={() => onOpen(n)}
        className="group flex min-h-16 min-w-0 flex-1 cursor-pointer items-start gap-4 px-4 py-4 text-left outline-none transition-[background-color,transform] duration-200 hover:bg-white/[0.04] focus-visible:bg-white/[0.06] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand active:scale-[0.995] sm:px-5"
      >
        <span className={cn("mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl", tone)}>
          <Glyph className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            {!n.read && <span className="h-2 w-2 shrink-0 rounded-full bg-brand" role="img" aria-label="Unread" />}
            <span className={cn("truncate text-sm", n.read ? "font-medium text-text-secondary" : "font-bold text-text-primary")}>{n.title}</span>
          </span>
          {n.body && <span className="mt-1 line-clamp-2 block text-sm leading-relaxed text-text-muted">{n.body}</span>}
          <span className="mt-1.5 flex items-center gap-2 text-xs text-text-muted">
            <span className="font-semibold uppercase tracking-widest">{label}</span>
            <span aria-hidden="true">·</span>
            <time dateTime={n.createdAt}>{timeAgo(n.createdAt)}</time>
          </span>
        </span>
      </button>
      {!n.read && (
        <button
          type="button"
          onClick={() => onMarkRead(n)}
          disabled={busy}
          aria-label={`Mark "${n.title}" as read`}
          title="Mark as read"
          className="my-auto mr-2 grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-xl text-text-muted transition-colors hover:bg-white/5 hover:text-success focus-visible:outline-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-40 active:scale-95 sm:mr-3"
        >
          <Check className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </li>
  );
}
