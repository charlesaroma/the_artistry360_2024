/* Buy Votes Step */
import { useState } from "react";
import { ArrowLeft, Lock, LoaderCircle, Minus, Plus } from "lucide-react";
import PriceBreakdown from "@/components/payments/PriceBreakdown";
import BeforeYouPay from "@/components/payments/BeforeYouPay";
import { PaymentLogos } from "@/components/ui/PaymentLogo";
import { useCharges } from "@/store/tanstackStore/queries/site";
import { FEE_NOTE } from "@/utils/charges";
import { STEP_BODY, STEP_FOOTER, STEP_HEADER } from "./payStepLayout";

const MAX = 10000; // the API caps one order here
const ugx = (n) => `UGX ${n.toLocaleString("en-UG")}`;

/**
 * Choose any number of votes, then pay on PesaPal's own page (MTN MoMo, Airtel Money or
 * card). No phone or card field lives here: payment details never touch our
 * pages. Live, `POST payments/orders` returns the PesaPal link and only the
 * IPN webhook adds the votes (docs/10-voting.md).
 */
export default function BuyVotesStep({ titleId, campaign, participant, buying, error, onBuy, onBack }) {
  // The typed text, so the field can be cleared while typing.
  const [text, setText] = useState("10");
  const price = campaign.votePriceUGX ?? 500;
  const votes = Number(text);
  const valid = Number.isInteger(votes) && votes >= 1 && votes <= MAX;
  // The charges go on top of the votes' price; the total is what PesaPal asks for.
  const charges = useCharges(valid ? votes * price : 0);

  const step = (by) => setText(String(Math.min(MAX, Math.max(1, (valid ? votes : 0) + by))));

  const payButton = (
    <button type="button" onClick={() => onBuy(votes)} disabled={buying || !valid} className="btn btn-primary btn-lg w-full aria-busy:cursor-wait" aria-busy={buying || undefined}>
      {buying ? <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Lock className="h-4 w-4" aria-hidden="true" />}
      {buying ? "Confirming payment…" : valid ? `Pay ${ugx(charges.totalUGX)} with PesaPal` : "Pay with PesaPal"}
    </button>
  );
  const finalNote = <p className="text-center text-xs text-text-muted">All vote purchases are final and non-refundable.</p>;

  return (
    <>
      {/* Stays put while the rest scrolls. */}
      <div className={STEP_HEADER}>
        <button type="button" onClick={onBack} disabled={buying} aria-label="Back" className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full text-text-muted transition-colors hover:bg-white/5 hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-40">
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <img src={participant.photo} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover object-[center_25%]" />
        <div className="min-w-0">
          <h2 id={titleId} className="truncate text-base font-bold text-text-primary">Buy votes</h2>
          <p className="truncate text-xs text-text-muted">for {participant.fullName}</p>
        </div>
      </div>

      {/* One column on a phone; on a laptop choosing on the left, paying on the right. */}
      <div className={STEP_BODY}>
      <div className="grid gap-5 p-6 lg:grid-cols-2 lg:gap-6">
        <div className="min-w-0">
          <label htmlFor="vote-count" className="mb-3 block text-xs font-bold uppercase tracking-widest text-text-muted">How many votes?</label>
          {/* Quick picks */}
          <div className="mb-3 flex gap-2">
            {[50, 100, 500].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setText(String(n))}
                disabled={buying}
                className={`flex-1 rounded-xl border px-3 py-2 text-sm font-bold transition-colors cursor-pointer disabled:opacity-40 ${
                  votes === n
                    ? "border-brand bg-brand/20 text-brand"
                    : "border-white/10 bg-white/[0.03] text-text-secondary hover:border-white/25 hover:text-text-primary"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
          <div className="flex items-stretch gap-3">
            <button type="button" onClick={() => step(-1)} disabled={buying || !valid || votes <= 1} aria-label="One vote fewer" className="grid w-14 shrink-0 cursor-pointer place-items-center rounded-2xl border border-white/10 bg-white/[0.03] text-text-primary transition-colors hover:border-white/25 hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-40">
              <Minus className="h-5 w-5" aria-hidden="true" />
            </button>
            <input
              id="vote-count"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={text}
              onChange={(e) => setText(e.target.value.replace(/\D/g, "").slice(0, 5))}
              disabled={buying}
              aria-invalid={!valid || undefined}
              aria-describedby="vote-count-hint"
              className="h-16 min-w-0 flex-1 rounded-2xl border border-white/10 bg-surface-primary text-center font-mono text-3xl font-bold text-text-primary outline-none transition-colors focus:border-brand aria-invalid:border-danger"
            />
            <button type="button" onClick={() => step(1)} disabled={buying || votes >= MAX} aria-label="One vote more" className="grid w-14 shrink-0 cursor-pointer place-items-center rounded-2xl border border-white/10 bg-white/[0.03] text-text-primary transition-colors hover:border-white/25 hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-40">
              <Plus className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <p id="vote-count-hint" className={`mt-2 text-center text-xs ${valid ? "text-text-muted" : "text-danger"}`}>
            {valid ? `${ugx(price)} a vote, ${FEE_NOTE}` : `Enter a number from 1 to ${MAX.toLocaleString()}`}
          </p>
        </div>

        <div className="flex min-w-0 flex-col gap-5">
        {valid ? (
          <PriceBreakdown label={`${votes.toLocaleString()} vote${votes === 1 ? "" : "s"}`} charges={charges} />
        ) : (
          <div className="flex items-baseline justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
            <span className="text-sm text-text-secondary">Total</span>
            <span className="font-mono text-lg font-bold text-text-primary">–</span>
          </div>
        )}

        {valid && <BeforeYouPay totalUGX={charges.totalUGX} />}

        {error && <p role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>}

        {/* On a laptop Pay is here; on a phone it's pinned at the bottom. */}
        <div className="hidden flex-col gap-5 lg:flex">
          {finalNote}
          {payButton}
        </div>
        {buying ? (
          <p className="text-center text-xs leading-relaxed text-text-muted">
            A payment request was sent to your phone. Approve it with your MoMo PIN to add your votes.
          </p>
        ) : (
          <>
            <PaymentLogos className="justify-center" />
            <p className="text-center text-xs leading-relaxed text-text-muted">
              You pay on PesaPal's secure page with MTN MoMo, Airtel Money or card. We never see your card or PIN.
            </p>
          </>
        )}
        </div>
      </div>
      </div>

      {/* Phone: the total and Pay, always in view. */}
      <div className={STEP_FOOTER}>
        {valid && (
          <p className="flex items-baseline justify-between text-sm">
            <span className="text-text-secondary">Total</span>
            <span className="font-mono text-lg font-bold text-text-primary">{ugx(charges.totalUGX)}</span>
          </p>
        )}
        {payButton}
        {finalNote}
      </div>
    </>
  );
}
