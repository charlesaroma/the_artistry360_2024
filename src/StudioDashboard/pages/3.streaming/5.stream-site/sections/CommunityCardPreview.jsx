/* Community Card Preview */
// The block every film page shows under its details. Kept visually identical
// to the stream site's CommunityCard so admins see what members will see.
import { Megaphone, Users } from "lucide-react";

import { WhatsApp } from "@/components/ui/BrandIcons";

export default function CommunityCardPreview({ heading, body, channelUrl, groupUrl }) {
  return (
    <div className="rounded-2xl border border-whatsapp/25 bg-linear-to-br from-whatsapp/10 to-transparent p-5">
      <div className="mb-3 flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-whatsapp text-black"><WhatsApp className="h-5 w-5" /></span>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-text-primary">{heading || "Join the community"}</p>
          <p className="text-xs text-text-muted">{body}</p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <span className={`flex min-h-11 items-center justify-center gap-2 rounded-xl text-xs font-bold ${channelUrl ? "bg-whatsapp text-black" : "border border-dashed border-white/15 text-text-muted"}`}>
          <Megaphone className="h-4 w-4" aria-hidden="true" /> Follow the Channel
        </span>
        <span className={`flex min-h-11 items-center justify-center gap-2 rounded-xl text-xs font-bold ${groupUrl ? "border border-whatsapp/40 text-whatsapp" : "border border-dashed border-white/15 text-text-muted"}`}>
          <Users className="h-4 w-4" aria-hidden="true" /> Join the Group
        </span>
      </div>
    </div>
  );
}
