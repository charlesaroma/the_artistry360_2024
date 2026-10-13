/* Booking Reply Actions */
import { Mail, MessageCircle, Phone } from "lucide-react";

import { replyLinks } from "./replyLinks";

const ICONS = { email: Mail, WhatsApp: MessageCircle, phone: Phone };

/**
 * Email, WhatsApp and Call, each pre-filled. Using one is logged in the
 * history, and on a new request it also marks it Contacted.
 */
export default function ReplyActions({ booking, names, onReply }) {
  const links = replyLinks(booking, names);
  if (!links.length) return <p className="text-sm text-text-muted">No email or phone was left.</p>;
  return (
    <div className="flex flex-wrap gap-2">
      {links.map((l) => {
        const Icon = ICONS[l.via];
        return (
          <a
            key={l.via}
            href={l.href}
            target={l.via === "WhatsApp" ? "_blank" : undefined}
            rel="noreferrer"
            onClick={() => onReply(l.via)}
            className="btn btn-ghost min-h-11 px-4"
          >
            <Icon className="h-4 w-4" aria-hidden="true" /> {l.label}
          </a>
        );
      })}
      {booking.status === "new" && <p className="basis-full text-xs text-text-muted">Replying marks this request Contacted.</p>}
    </div>
  );
}
