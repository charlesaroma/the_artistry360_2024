/* Participant Card */

const MEDALS = {
  1: "bg-gold text-black",
  2: "bg-silver text-black",
  3: "bg-bronze text-black",
};

/**
 * A contestant: their photo, name and vote count — nothing more. The whole
 * card is the button to vote. Vote count overlays the photo so it reads at a
 * glance without cluttering the card. Medals mark the top three.
 */
export default function ParticipantCard({ participant, rank, onClick, disabled = false }) {
  const medal = MEDALS[rank];

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={`${participant.fullName}, ${participant.votes.toLocaleString()} votes, rank ${rank}${disabled ? "" : ". Vote"}`}
      className="group block w-full cursor-pointer text-left outline-offset-4 disabled:cursor-default"
    >
      <div className="relative aspect-3/4 overflow-hidden rounded-2xl bg-surface-card ring-1 ring-white/8 transition duration-300 group-enabled:group-hover:-translate-y-1.5 group-enabled:group-hover:ring-brand/60 group-enabled:group-hover:shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
        {/* Portrait */}
        <img
          src={participant.photo}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-enabled:group-hover:scale-105"
        />

        {/* Gradient so the vote count is always readable */}
        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/15 to-transparent" />

        {/* Vote count — inside the card, bottom-left */}
        <div className="absolute bottom-3 left-3 right-3">
          <p className="leading-none">
            <span className="font-mono text-xl font-extrabold text-white drop-shadow-lg">
              {participant.votes.toLocaleString()}
            </span>
            <span className="ml-1.5 text-[10px] font-bold uppercase tracking-wider text-brand">
              votes
            </span>
          </p>
        </div>

        {/* Medal for top 3 */}
        {medal && (
          <span
            className={`absolute right-2.5 top-2.5 grid h-7 w-7 place-items-center rounded-full text-caption font-bold shadow-lg ${medal}`}
            aria-hidden="true"
          >
            {rank}
          </span>
        )}
      </div>

      {/* Name */}
      <p className="mt-2.5 truncate text-sm font-semibold text-text-secondary transition-colors group-enabled:group-hover:text-text-primary">
        {participant.fullName}
      </p>
    </button>
  );
}
