/* Before You Pay */
// Above every Pay button: how much to have on the phone (the total plus what
// MTN or Airtel may charge on top), and the three steps on PesaPal's page,
// ending with the one people miss: approving the prompt on their phone. The
// why behind the extra is behind Read more.
import { useId, useState } from "react";
import { ChevronDown, Smartphone } from "lucide-react";

import { networkFeeAllowance } from "@/utils/charges";

const ugx = (n) => `UGX ${(n || 0).toLocaleString("en-UG")}`;

const STEPS = ["Choose MTN MoMo, Airtel Money or card", "Enter your mobile money number", "Approve the prompt on your phone with your PIN"];

export default function BeforeYouPay({ totalUGX, className = "" }) {
  const extra = networkFeeAllowance(totalUGX);
  const [open, setOpen] = useState(false);
  const moreId = useId();
  return (
    <div className={`flex flex-col gap-3 rounded-2xl border border-brand/30 bg-brand/10 px-4 py-3 text-left text-sm ${className}`}>
      <div className="flex items-start gap-2.5">
        <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
        <div className="min-w-0 text-text-secondary">
          <strong className="block text-text-primary">Have at least {ugx(totalUGX + extra)} on your phone</strong>
          <span className="text-xs">
            Total + about {ugx(extra)} network fee ·{" "}
            <button
              type="button"
              aria-expanded={open}
              aria-controls={moreId}
              onClick={() => setOpen((o) => !o)}
              className="inline-flex cursor-pointer items-center gap-0.5 font-semibold text-brand underline-offset-2 hover:underline"
            >
              {open ? "Show less" : "Read more"}
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
            </button>
          </span>
          {open && (
            <p id={moreId} className="mt-2 text-xs leading-relaxed">
              {ugx(totalUGX)} is this payment. MTN or Airtel may also charge you about {ugx(extra)} as their own transaction fee: it goes to your network, not to us, so keep it on your phone too. Paying by card? Just the total.
            </p>
          )}
        </div>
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
