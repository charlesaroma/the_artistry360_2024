/* VIP Package Step */
import { ArrowLeft, Check, Crown, LoaderCircle, Lock, Sparkles, Ticket } from "lucide-react";
import { PaymentLogos } from "@/components/ui/PaymentLogo";

const ugx = (n) => `UGX ${(n || 0).toLocaleString("en-UG")}`;

export default function VipPackageStep({
  titleId,
  campaign,
  participant,
  upgradingVip,
  error,
  onUpgrade,
  onBack,
}) {
  const price = campaign.vipPriceUGX || 90000;
  const dailyVotes = campaign.vipDailyVotes || 10;
  const ticketPerk = campaign.vipTicketPerk || "Free Movie Premiere & Event Ticket";

  return (
    <>
      <div className="flex items-center gap-3 border-b border-white/5 p-5 pr-16">
        <button
          type="button"
          onClick={onBack}
          disabled={upgradingVip}
          aria-label="Back"
          className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full text-text-muted transition-colors hover:bg-white/5 hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <img
          src={participant.photo}
          alt=""
          className="h-12 w-12 shrink-0 rounded-full object-cover object-[center_25%]"
        />
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <Crown className="h-4 w-4 text-amber-400" />
            <h2 id={titleId} className="truncate text-base font-bold text-text-primary">
              Become a VIP Voter
            </h2>
          </div>
          <p className="truncate text-xs text-text-muted">for {participant.fullName}</p>
        </div>
      </div>

      <div className="flex flex-col gap-5 p-6">
        {/* VIP Value Banner */}
        <div className="relative overflow-hidden rounded-3xl border border-amber-400/30 bg-linear-to-b from-amber-500/15 via-amber-500/5 to-transparent p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-amber-300">
                <Sparkles className="h-3 w-3" /> VIP Package
              </span>
              <p className="mt-2 text-2xl font-black text-white tabular-nums">
                {ugx(price)}
              </p>
              <p className="text-xs text-text-muted">One-time payment · Active for entire campaign</p>
            </div>
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-amber-400/20 text-amber-300 ring-1 ring-amber-400/30">
              <Crown className="h-7 w-7" />
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-3 pt-3 border-t border-white/10 text-sm">
            <div className="flex items-start gap-3">
              <div className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-amber-400/20 text-amber-300 mt-0.5">
                <Check className="h-3.5 w-3.5 stroke-[3]" />
              </div>
              <p className="text-text-primary font-medium">
                <strong className="text-white font-bold">{dailyVotes} votes every day</strong> instead of just 1, until the campaign ends.
              </p>
            </div>

            <div className="flex items-start gap-3">
              <div className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-amber-400/20 text-amber-300 mt-0.5">
                <Ticket className="h-3.5 w-3.5" />
              </div>
              <p className="text-text-primary font-medium">
                <strong className="text-amber-300 font-bold">1 Free Event Ticket:</strong> {ticketPerk} when premiering the movie / showcase.
              </p>
            </div>

            <div className="flex items-start gap-3">
              <div className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-amber-400/20 text-amber-300 mt-0.5">
                <Check className="h-3.5 w-3.5 stroke-[3]" />
              </div>
              <p className="text-text-primary font-medium">
                Instant boost: casts your first <strong className="text-white">{dailyVotes} votes</strong> immediately today!
              </p>
            </div>
          </div>
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
            {error}
          </p>
        )}

        <p className="text-center text-xs text-text-muted">
          This package is final and non-refundable once payment is confirmed.
        </p>

        <button
          type="button"
          onClick={onUpgrade}
          disabled={upgradingVip}
          className="flex min-h-13 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-amber-400 to-amber-500 px-4 font-bold text-black shadow-lg shadow-amber-500/20 transition-all hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {upgradingVip ? (
            <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
          ) : (
            <Lock className="h-4 w-4" aria-hidden="true" />
          )}
          {upgradingVip ? "Activating VIP Package…" : `Pay ${ugx(price)} with PesaPal`}
        </button>

        <PaymentLogos className="justify-center" />
        <p className="text-center text-xs leading-relaxed text-text-muted">
          Secure payment via PesaPal with MTN MoMo, Airtel Money, or bank card.
        </p>
      </div>
    </>
  );
}
