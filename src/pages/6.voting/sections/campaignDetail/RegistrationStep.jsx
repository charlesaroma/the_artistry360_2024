/* Registration Step */
import { ArrowLeft, Lock, LoaderCircle, Users } from "lucide-react";
import PriceBreakdown from "@/components/payments/PriceBreakdown";
import BeforeYouPay from "@/components/payments/BeforeYouPay";
import { useCharges } from "@/store/tanstackStore/queries/site";
import { STEP_BODY, STEP_HEADER } from "./payStepLayout";
import PayTrust from "./PayTrust";

const ugx = (n) => `UGX ${n.toLocaleString("en-UG")}`;

/**
 * Pay a contestant's registration fee (docs/21): the school's fee, set per campaign in the Studio, paid here on
 * PesaPal's own page instead of in cash. It unlocks the contestant's audition video for everyone, once. The price
 * is the server's; this page only shows it.
 */
export default function RegistrationStep({ titleId, campaign, participant, paying, error, onPay, onBack }) {
  const fee = campaign.registrationFeeUGX ?? 0;
  const charges = useCharges(fee);

  return (
    <>
      <div className={STEP_HEADER}>
        <button type="button" onClick={onBack} disabled={paying} aria-label="Back" className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full text-text-muted transition-colors hover:bg-white/5 hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-40">
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <img src={participant.photo} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover object-[center_25%]" />
        <div className="min-w-0">
          <h2 id={titleId} className="truncate text-base font-bold text-text-primary">Registration fee</h2>
          <p className="truncate text-xs text-text-muted">for {participant.fullName}</p>
        </div>
      </div>

      <div className={STEP_BODY}>
        <div className="grid gap-5 p-6 lg:grid-cols-2 lg:gap-6">
          {/* What it is */}
          <div className="flex min-w-0 flex-col gap-4">
            <p className="text-sm leading-relaxed text-text-secondary">
              This is {participant.fullName}'s registration fee for <span className="font-semibold text-text-primary">{campaign.title}</span>. Pay it here instead of in cash: it goes straight to The Artistry360, and you get a receipt from PesaPal.
            </p>
            <div className="flex gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm text-text-secondary">
              <Users className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
              <p className="leading-relaxed">
                <span className="font-semibold text-text-primary">Paid once, for the whole family.</span> As soon as it's paid, {participant.fullName}'s audition video opens for everyone who visits this page. Nobody pays twice.
              </p>
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-5">
            <PriceBreakdown label="Registration fee" charges={charges} />
            <BeforeYouPay totalUGX={charges.totalUGX} />
            {error && <p role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>}
            <div className="flex flex-col gap-5">
              <p className="text-center text-xs text-text-muted">Registration fees are final and non-refundable.</p>
              <button type="button" onClick={onPay} disabled={paying || fee <= 0} className="btn btn-primary btn-lg w-full aria-busy:cursor-wait" aria-busy={paying || undefined}>
                {paying ? <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Lock className="h-4 w-4" aria-hidden="true" />}
                {paying ? "Confirming payment…" : `Pay ${ugx(charges.totalUGX)} with PesaPal`}
              </button>
              {!paying && <PayTrust />}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
