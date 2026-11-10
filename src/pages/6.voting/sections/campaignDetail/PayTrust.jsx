/* Pay Trust */
// Right under every Pay button: that PesaPal takes the payment, and the ways
// to pay. Compact for the phone's pinned Pay bar, where room is short.
import { Lock } from "lucide-react";

import { PaymentLogos } from "@/components/ui/PaymentLogo";

export default function PayTrust({ compact = false }) {
  if (compact) {
    return (
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5">
        <PaymentLogos tileClassName="h-6 w-9 px-1 py-0.5" />
        <span className="flex items-center gap-1 text-xs text-text-muted">
          <Lock className="h-3 w-3 text-success" aria-hidden="true" /> Secure payment by PesaPal
        </span>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center gap-2">
      <PaymentLogos className="justify-center" />
      <p className="text-center text-xs leading-relaxed text-text-muted">
        Secure payment by PesaPal with MTN MoMo, Airtel Money or card. We never see your card or PIN.
      </p>
    </div>
  );
}
