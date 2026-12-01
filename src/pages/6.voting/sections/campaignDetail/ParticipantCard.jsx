/* Participant Card */
import { Lock, Play } from "lucide-react";

import { formatVotes } from "@/utils/voting";

/**
 * A contestant: name above the photo, vote count below it. The whole card
 * is the button to vote. No rank badges: the leaderboard's rows show the
 * order (1st alone, then 2nd and 3rd, then everyone else). Screen readers
 * still hear the rank.
 */
export default function ParticipantCard({ participant, rank, onClick, disabled = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={`${participant.fullName}, ${formatVotes(participant.votes)} votes, rank ${rank}${participant.audition ? (participant.audition.locked ? ", audition video locked" : ", has an audition video") : ""}${disabled ? "" : ". Vote"}`}
      className="group block w-full cursor-pointer text-center outline-offset-4 disabled:cursor-default"
    >
      {/* Name */}
      <p className="mb-2.5 truncate text-sm font-semibold text-text-primary transition-colors group-enabled:group-hover:text-brand">
        {participant.fullName}
      </p>

      {/* Portrait */}
      <div className="relative aspect-3/4 overflow-hidden rounded-2xl bg-surface-card ring-1 ring-white/8 transition duration-300 group-enabled:group-hover:-translate-y-1.5 group-enabled:group-hover:ring-brand/60 group-enabled:group-hover:shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
        <img
          src={participant.photo}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-enabled:group-hover:scale-105"
        />
        {/* Audition video: a play mark when it's open, a lock while the registration fee is unpaid (docs/21). */}
        {participant.audition && (
          <span className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-black/65 text-white ring-1 ring-white/20 backdrop-blur-sm" aria-hidden="true">
            {participant.audition.locked ? <Lock className="h-3.5 w-3.5" /> : <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />}
          </span>
        )}
      </div>

      {/* Votes */}
      <p className="mt-2.5 leading-none">
        <span className="font-mono text-xl font-extrabold tabular-nums text-text-primary">{formatVotes(participant.votes)}</span>
        <span className="ml-1.5 text-xs font-bold uppercase tracking-wider text-brand">votes</span>
      </p>
    </button>
  );
}
