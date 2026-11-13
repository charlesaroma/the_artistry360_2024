/* VIP Status Card */
// On the campaign page, for a signed-in VIP voter, in place of "Become a VIP
// Voter": who their automatic daily votes go to, how far they've got, when
// the next arrive, and their event ticket code.
import { Crown, Ticket } from "lucide-react";
import { formatVotes } from "@/utils/voting";

const nextLabel = (iso) => new Date(iso).toLocaleString("en-GB", { weekday: "short", hour: "2-digit", minute: "2-digit" });

export default function VipStatusCard({ vipStatus }) {
  const pass = vipStatus.pass;
  return (
    <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-amber-400/30 bg-amber-400/10 p-4 text-left text-sm">
      <p className="flex items-center gap-2 font-bold text-amber-300">
        <Crown className="h-4 w-4 text-amber-400" aria-hidden="true" /> You're a VIP voter
      </p>
      {pass && (
        <p className="leading-relaxed text-text-secondary">
          {pass.running ? (
            <>
              {vipStatus.dailyVotes} votes go to <strong className="text-text-primary">{pass.contestantName ?? "your contestant"}</strong> automatically every day.
              <span className="mt-1 block text-xs text-text-muted">
                Day {pass.day} · {formatVotes(pass.votesGiven)} votes so far{pass.nextCreditAt && ` · next ${nextLabel(pass.nextCreditAt)}`}
              </span>
            </>
          ) : (
            <>
              Voting has closed: {formatVotes(pass.votesGiven)} votes given{pass.contestantName && <> to <strong className="text-text-primary">{pass.contestantName}</strong></>}.
            </>
          )}
        </p>
      )}
      {vipStatus.ticketCode && (
        <p className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/40 px-3 py-2">
          <span className="flex items-center gap-1.5 text-xs text-text-muted">
            <Ticket className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" /> Event ticket
          </span>
          <span className="font-mono text-sm font-bold text-amber-300">{vipStatus.ticketCode}</span>
        </p>
      )}
      {pass?.running && <p className="text-xs text-text-muted">To send them to someone else, tap that contestant's photo.</p>}
    </div>
  );
}
