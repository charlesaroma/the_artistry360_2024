/* Buy Votes Step */
import { useState } from "react";
import { ArrowLeft, Lock, LoaderCircle } from "lucide-react";

const PACKS = [10, 50, 100, 500];
const ugx = (n) => `UGX ${n.toLocaleString("en-UG")}`;

/**
 * Pick a pack, then pay on PesaPal's own page (MTN MoMo, Airtel Money or
 * card). No phone or card field lives here: payment details never touch our
 * pages. Live, `POST payments/orders` returns the PesaPal link and only the
 * IPN webhook adds the votes (docs/10-voting.md).
 */
export default function BuyVotesStep({ titleId, campaign, participant, buying, error, onBuy, onBack }) {
  const [votes, setVotes] = useState(PACKS[1]);
  const price = campaign.votePriceUGX ?? 500;

  return (
    <>
      <div className="flex items-center gap-3 border-b border-white/5 p-5 pr-16">
        <button type="button" onClick={onBack} disabled={buying} aria-label="Back" className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full text-text-muted transition-colors hover:bg-white/5 hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-40">
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <img src={participant.photo} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover object-[center_25%]" />
        <div className="min-w-0">
          <h2 id={titleId} className="truncate text-base font-bold text-text-primary">Buy votes</h2>
          <p className="truncate text-xs text-text-muted">for {participant.fullName} · No. {participant.number}</p>
        </div>
      </div>

      <div className="flex flex-col gap-5 p-6">
        <fieldset>
          <legend className="mb-3 text-xs font-bold uppercase tracking-widest text-text-muted">How many votes?</legend>
          <div className="grid grid-cols-2 gap-3">
            {PACKS.map((n) => {
              const selected = n === votes;
              return (
                <label
                  key={n}
                  className={`flex cursor-pointer flex-col items-center gap-0.5 rounded-2xl border px-3 py-4 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-brand ${selected ? "border-brand bg-brand/15" : "border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.06]"}`}
                >
                  <input type="radio" name="votes" value={n} checked={selected} onChange={() => setVotes(n)} disabled={buying} className="sr-only" />
                  <span className={`font-mono text-2xl font-bold ${selected ? "text-brand" : "text-text-primary"}`}>{n}</span>
                  <span className="text-xs text-text-muted">{ugx(n * price)}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="flex items-baseline justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
          <span className="text-sm text-text-secondary">{votes} votes × {ugx(price)}</span>
          <span className="font-mono text-lg font-bold text-text-primary">{ugx(votes * price)}</span>
        </div>

        {error && <p role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>}

        <button
          type="button"
          onClick={() => onBuy(votes)}
          disabled={buying}
          className="flex min-h-13 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-brand px-4 font-bold text-surface-primary transition-colors hover:bg-brand-light disabled:cursor-wait disabled:opacity-70"
        >
          {buying ? <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Lock className="h-4 w-4" aria-hidden="true" />}
          {buying ? "Confirming payment…" : `Pay ${ugx(votes * price)} with PesaPal`}
        </button>
        <p className="text-center text-xs leading-relaxed text-text-muted">
          You pay on PesaPal's secure page with MTN MoMo, Airtel Money or card. We never see your card or PIN.
        </p>
      </div>
    </>
  );
}
