/* Talent Card */
import { NavLink } from "react-router-dom";
import { ArrowRight, Check, Plus } from "lucide-react";

import { shortlist, useShortlist } from "@/store/context/shortlist";
import { cn } from "@/utils/cn";
import { rolesLine } from "@/utils/talent";

/**
 * A roster card. The whole card opens the profile (an arrow shows on hover,
 * no repeated "View profile" words); the corner button adds or removes the
 * talent from the booking shortlist. The button sits beside the link, not in
 * it, so each has its own tap target.
 */
export default function TalentCard({ profile }) {
  const picked = useShortlist().includes(profile.talentId);
  return (
    <div className="group relative aspect-3/4 overflow-hidden rounded-2xl border border-border-default shadow-lg transition-all duration-500 hover:border-brand/40 hover:shadow-[0_12px_40px_color-mix(in_oklab,var(--color-brand)_15%,transparent)]">
      <NavLink to={`/profile/${profile.id}`} aria-label={`Talent ${profile.talentId}: ${rolesLine(profile)}`} className="absolute inset-0">
        <img
          src={profile.profileImg}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover brightness-[0.75] transition-all duration-700 group-hover:scale-105 group-hover:brightness-90"
        />
        {/* Details: always visible, since touch screens have no hover */}
        <span className="absolute inset-x-0 bottom-0 flex flex-col gap-2 bg-linear-to-t from-surface-primary via-surface-primary/75 to-transparent p-3 pt-16 sm:p-4 sm:pt-20">
          {/* Talent ID only: names stay private (identity protected) */}
          <span className="flex items-center justify-between gap-2">
            <span className="w-fit rounded-full border border-brand/40 bg-brand/20 px-2.5 py-0.5 font-mono text-xs font-bold tracking-widest text-brand">
              {profile.talentId}
            </span>
            <ArrowRight className="h-4 w-4 -translate-x-1 text-brand opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" aria-hidden="true" />
          </span>
          <span className="truncate text-xs font-semibold uppercase tracking-wider text-text-secondary">
            {rolesLine(profile)}
          </span>
        </span>
      </NavLink>

      <button
        type="button"
        onClick={() => shortlist.toggle(profile.talentId)}
        aria-pressed={picked}
        aria-label={picked ? `Remove ${profile.talentId} from your shortlist` : `Add ${profile.talentId} to your shortlist`}
        className={cn(
          "absolute right-2 top-2 z-10 grid h-11 w-11 place-items-center rounded-full border backdrop-blur-md transition-colors",
          picked ? "border-brand bg-brand text-black" : "border-white/20 bg-black/50 text-text-primary hover:border-brand hover:text-brand",
        )}
      >
        {picked ? <Check className="h-5 w-5" aria-hidden="true" /> : <Plus className="h-5 w-5" aria-hidden="true" />}
      </button>
    </div>
  );
}
