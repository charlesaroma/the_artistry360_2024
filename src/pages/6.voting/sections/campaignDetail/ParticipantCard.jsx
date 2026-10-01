/* Participant Card */

const MEDALS = {
  1: "bg-gold text-black",
  2: "bg-silver text-black",
  3: "bg-bronze text-black",
};

/**
 * A contestant: their photo, name, number and votes, nothing more. The whole
 * card is the button to vote (no extra button on it, nothing popping up on
 * hover beyond a lift). Medals mark the top three only.
 */
export default function ParticipantCard({ participant, rank, onClick, disabled = false }) {
  const medal = MEDALS[rank];
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={`${participant.fullName}, number ${participant.number}, ${participant.votes.toLocaleString()} votes, rank ${rank}${disabled ? "" : ". Vote"}`}
      className="group block w-full cursor-pointer text-left outline-offset-4 disabled:cursor-default"
    >
      <div className="relative aspect-4/5 overflow-hidden rounded-2xl bg-surface-card ring-1 ring-white/8 transition duration-300 group-enabled:group-hover:-translate-y-1 group-enabled:group-hover:ring-brand/50 group-enabled:group-hover:shadow-[0_18px_50px_rgb(0_0_0/0.5)]">
        <img src={participant.photo} alt="" loading="lazy" className="h-full w-full object-cover" />
        {medal && (
          <span className={`absolute right-2.5 top-2.5 grid h-7 w-7 place-items-center rounded-full text-caption font-bold shadow-lg ${medal}`} aria-hidden="true">
            {rank}
          </span>
        )}
      </div>
      <p className="mt-2.5 truncate text-body font-semibold text-text-primary">{participant.fullName}</p>
      <p className="text-small text-text-muted">
        No. {participant.number} · <span className="font-semibold text-text-secondary">{participant.votes.toLocaleString()}</span> votes
      </p>
    </button>
  );
}
