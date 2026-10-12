/* Shortlist Chip */
import { X } from "lucide-react";

import { shortlist } from "@/store/context/shortlist";
import { useProfile } from "@/store/tanstackStore/queries/site";
import { rolesLine } from "@/utils/talent";

/** One shortlisted talent on the request page: photo, ID, skills, remove. */
export default function ShortlistChip({ talentId }) {
  const { data: profile, isError } = useProfile(talentId.toLowerCase());
  return (
    <li className="flex items-center gap-3 rounded-2xl border border-border-default bg-surface-card/60 p-2 pr-1">
      {profile ? (
        <img src={profile.profileImg} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
      ) : (
        <span className={`h-14 w-14 shrink-0 rounded-xl bg-white/5 ${isError ? "" : "animate-pulse"}`} />
      )}
      <span className="min-w-0 flex-1">
        <span className="block font-mono text-sm font-bold tracking-widest text-brand">{talentId}</span>
        <span className="block truncate text-xs text-text-muted">{profile ? rolesLine(profile) : isError && "No longer listed: remove it"}</span>
        {/* Still bookable, but the guest should know before they send. */}
        {profile && profile.availability !== "available" && (
          <span className="block text-xs font-semibold text-warning">{profile.availability === "on-project" ? "On a project: dates may be limited" : "Not taking bookings right now"}</span>
        )}
      </span>
      <button type="button" onClick={() => shortlist.remove(talentId)} aria-label={`Remove ${talentId}`} className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-text-muted hover:bg-white/8 hover:text-text-primary">
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </li>
  );
}
