/* Before You Pay */
// Above every Pay button: how much to have on the phone (the total plus what
// MTN or Airtel may charge on top), and the three steps on PesaPal's page,
// ending with the one people miss: approving the prompt on their phone.
import { Smartphone } from "lucide-react";

import { networkFeeAllowance } from "@/utils/charges";

const ugx = (n) => `UGX ${(n || 0).toLocaleString("en-UG")}`;

const STEPS = ["Choose MTN MoMo, Airtel Money or card", "Enter your mobile money number", "Approve the prompt on your phone with your PIN"];

export default function BeforeYouPay({ totalUGX, className = "" }) {
  const extra = networkFeeAllowance(totalUGX);
  return (
    <div className={`flex flex-col gap-3 rounded-2xl border border-brand/30 bg-brand/10 px-4 py-3 text-left text-sm ${className}`}>
      <div className="flex items-start gap-2.5">
        <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
        <p className="leading-relaxed text-text-secondary">
          <strong className="block text-text-primary">Have at least {ugx(totalUGX + extra)} on your phone</strong>
          {ugx(totalUGX)} for this payment, plus about {ugx(extra)} that MTN or Airtel may charge you as their transaction fee. It goes to your network, not to us. Paying by card? Just the total.
        </p>
      </div>
      <ol className="flex flex-col gap-1.5 text-xs text-text-secondary">
        {STEPS.map((step, i) => (
          <li key={step} className="flex items-center gap-2.5">
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand/20 text-[11px] font-bold text-brand">{i + 1}</span>
            <span className={i === STEPS.length - 1 ? "font-semibold text-text-primary" : undefined}>{step}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
