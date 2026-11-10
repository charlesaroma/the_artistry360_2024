/* VIP Package Step */
import { useId, useState } from "react";
import { ArrowLeft, ChevronDown, Crown, LoaderCircle, Lock, Repeat, Search, Sparkles, Ticket, Zap } from "lucide-react";
import PriceBreakdown from "@/components/payments/PriceBreakdown";
import BeforeYouPay from "@/components/payments/BeforeYouPay";
import { useCharges } from "@/store/tanstackStore/queries/site";
import { FEE_NOTE } from "@/utils/charges";
import { STEP_BODY, STEP_FOOTER, STEP_HEADER } from "./payStepLayout";
import PayTrust from "./PayTrust";

// UGX with thousands separators, e.g. UGX 90,000.
const ugx = (n) => `UGX ${(n || 0).toLocaleString("en-UG")}`;

/**
 * Who gets the VIP package's votes, today's and every day's after: the
 * voter's own pick, never assumed. From a contestant's window they're chosen already (and can be
 * changed); from the campaign page nobody is, and Pay waits for a choice.
 */
function ContestantPicker({ participants, chosen, dailyVotes, disabled, onChoose }) {
  const [open, setOpen] = useState(!chosen);
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = q ? participants.filter((p) => p.fullName.toLowerCase().includes(q) || String(p.number) === q) : participants;

  if (chosen && !open) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3">
        <img src={chosen.photo} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover object-[center_25%]" />
        <p className="min-w-0 flex-1 text-sm text-text-secondary">
          Your {dailyVotes} votes a day go to <strong className="block truncate text-text-primary">{chosen.fullName}</strong>
        </p>
        <button type="button" disabled={disabled} onClick={() => setOpen(true)} className="shrink-0 cursor-pointer text-xs font-bold uppercase tracking-wider text-brand hover:text-brand-light disabled:cursor-not-allowed disabled:opacity-40">
          Change
        </button>
      </div>
    );
  }

  return (
    <fieldset className="flex flex-col gap-3" disabled={disabled}>
      <legend className="mb-3 text-sm font-bold text-text-primary">Who gets your {dailyVotes} votes a day?</legend>
      {participants.length > 8 && (
        <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-surface-primary px-3">
          <Search className="h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />
          <span className="sr-only">Find a contestant</span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name or number" className="h-10 w-full bg-transparent text-sm text-text-primary placeholder:text-text-muted focus:outline-hidden" />
        </label>
      )}
      <div className="grid max-h-64 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
        {shown.map((p) => {
          const picked = p.id === chosen?.id;
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={picked}
              onClick={() => {
                onChoose(p.id);
                setOpen(false);
              }}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border p-2 text-left transition-colors ${picked ? "border-amber-400/60 bg-amber-400/10" : "border-white/10 bg-white/[0.03] hover:border-white/25"}`}
            >
              <img src={p.photo} alt="" className="h-9 w-9 shrink-0 rounded-full object-cover object-[center_25%]" />
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-text-primary">{p.fullName}</span>
                <span className="text-xs text-text-muted">No. {p.number}</span>
              </span>
            </button>
          );
        })}
        {!shown.length && <p className="text-sm text-text-muted">No contestant matches “{query}”.</p>}
      </div>
    </fieldset>
  );
}

/**
 * What the package gives, at a glance: three highlights, with the details
 * (how the daily votes work, the ticket, the free vote, final sale) behind
 * Read more.
 */
function VipHighlights({ dailyVotes, ticketPerk, contestantName }) {
  const [open, setOpen] = useState(false);
  const moreId = useId();
  const who = contestantName ?? "your contestant";
  const highlights = [
    { Icon: Zap, text: `${dailyVotes} votes now` },
    { Icon: Repeat, text: `${dailyVotes} votes every day, automatically` },
    { Icon: Ticket, text: "1 free event ticket" },
  ];
  const details = [
    ["Daily votes", `${dailyVotes} votes go to ${who} automatically every 24 hours until voting closes. You don't need to come back and vote, and you can switch contestants at any time.`],
    ["Now", `Your first ${dailyVotes} votes go to ${who} as soon as PesaPal confirms your payment.`],
    ["Ticket", `${ticketPerk} when the movie or showcase premieres. Your ticket code is kept with your account.`],
    ["Your free vote", "It still counts 1 each day, like everyone's."],
    ["Final", "The package is final and non-refundable once payment is confirmed."],
  ];
  return (
    <div className="mt-4 border-t border-white/10 pt-4 text-sm">
      <ul className="flex flex-col gap-2.5">
        {highlights.map(({ Icon, text }) => (
          <li key={text} className="flex items-center gap-3 font-semibold text-white">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-amber-400/20 text-amber-300">
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            {text}
          </li>
        ))}
      </ul>
      {open && (
        <dl id={moreId} className="mt-4 flex flex-col gap-2.5 rounded-2xl bg-black/20 p-4 text-xs leading-relaxed">
          {details.map(([term, text]) => (
            <div key={term}>
              <dt className="font-bold text-amber-300">{term}</dt>
              <dd className="text-text-secondary">{text}</dd>
            </div>
          ))}
        </dl>
      )}
      <button
        type="button"
        aria-expanded={open}
        aria-controls={moreId}
        onClick={() => setOpen((o) => !o)}
        className="mt-3 inline-flex min-h-10 cursor-pointer items-center gap-1 text-xs font-bold uppercase tracking-wider text-amber-300 hover:text-amber-200"
      >
        {open ? "Show less" : "Read more"}
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
    </div>
  );
}

export default function VipPackageStep({
  titleId,
  campaign,
  participant,
  participants = [],
  upgradingVip,
  error,
  onChoose,
  onUpgrade,
  onBack,
}) {
  // Defaults for a campaign with no VIP terms set.
  const price = campaign.vipPriceUGX || 90000;
  const charges = useCharges(price);
  const dailyVotes = campaign.vipDailyVotes || 10;
  const ticketPerk = campaign.vipTicketPerk || "Free Movie Premiere & Event Ticket";

  const payButton = (
    <button type="button" onClick={onUpgrade} disabled={upgradingVip || !participant} className="btn btn-primary btn-lg w-full">
      {upgradingVip ? <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Lock className="h-4 w-4" aria-hidden="true" />}
      {upgradingVip ? "Opening PesaPal…" : participant ? `Pay ${ugx(charges.totalUGX)} with PesaPal` : "Choose a contestant to continue"}
    </button>
  );
  const finalNote = <p className="text-center text-xs text-text-muted">This package is final and non-refundable once payment is confirmed.</p>;

  return (
    <>
      {/* Header: back, the contestant, and what this step is. Stays put while the rest scrolls. */}
      <div className={STEP_HEADER}>
        <button
          type="button"
          onClick={onBack}
          disabled={upgradingVip}
          aria-label="Back"
          className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full text-text-muted transition-colors hover:bg-white/5 hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        {participant ? (
          <img src={participant.photo} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover object-[center_25%]" />
        ) : (
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-amber-400/15 text-amber-300">
            <Crown className="h-6 w-6" aria-hidden="true" />
          </span>
        )}
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <Crown className="h-4 w-4 text-amber-400" />
            <h2 id={titleId} className="truncate text-base font-bold text-text-primary">
              Become a VIP Voter
            </h2>
          </div>
          <p className="truncate text-xs text-text-muted">{participant ? `for ${participant.fullName}` : campaign.title}</p>
        </div>
      </div>

      {/* One column on a phone; on a laptop what you get on the left, who, what it costs and Pay on the right. */}
      <div className={STEP_BODY}>
      <div className="grid gap-5 p-6 lg:grid-cols-2 lg:gap-6">
      <div className="flex min-w-0 flex-col gap-5">
        {/* VIP Value Banner */}
        <div className="relative overflow-hidden rounded-3xl border border-amber-400/30 bg-linear-to-b from-amber-500/15 via-amber-500/5 to-transparent p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-amber-300">
                <Sparkles className="h-3 w-3" /> VIP Package
              </span>
              <p className="mt-2 text-2xl font-black text-white tabular-nums">{ugx(price)}</p>
              <p className="text-xs font-semibold text-text-muted">{FEE_NOTE}</p>
              <p className="text-xs text-text-muted">One-time payment · Whole campaign</p>
            </div>
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-amber-400/20 text-amber-300 ring-1 ring-amber-400/30">
              <Crown className="h-7 w-7" />
            </div>
          </div>

          <VipHighlights dailyVotes={dailyVotes} ticketPerk={ticketPerk} contestantName={participant?.fullName} />
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-5">
        <ContestantPicker participants={participants} chosen={participant} dailyVotes={dailyVotes} disabled={upgradingVip} onChoose={onChoose} />

        <PriceBreakdown label="VIP package" charges={charges} />

        {participant && <BeforeYouPay totalUGX={charges.totalUGX} />}

        {error && (
          <p role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
            {error}
          </p>
        )}

        {/* On a laptop Pay is here; on a phone it's pinned at the bottom. */}
        <div className="hidden flex-col gap-5 lg:flex">
          {finalNote}
          {payButton}
          <PayTrust />
        </div>
      </div>
      </div>
      </div>

      {/* Phone: the total and Pay, always in view. */}
      <div className={STEP_FOOTER}>
        {participant && (
          <p className="flex items-baseline justify-between text-sm">
            <span className="text-text-secondary">Total</span>
            <span className="font-mono text-lg font-bold text-text-primary">{ugx(charges.totalUGX)}</span>
          </p>
        )}
        {payButton}
        <PayTrust compact />
        {finalNote}
      </div>
    </>
  );
}
