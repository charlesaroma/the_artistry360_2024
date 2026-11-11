/* Pay Trust */
// Right under every Pay button: that PesaPal takes the payment, and the ways to pay.
import { PaymentLogos } from "@/components/ui/PaymentLogo";

export default function PayTrust() {
  return (
    <div className="flex flex-col items-center gap-2">
      <PaymentLogos className="justify-center" />
      <p className="text-center text-xs leading-relaxed text-text-muted">
        Secure payment by PesaPal with MTN MoMo, Airtel Money or card. We never see your card or PIN.
      </p>
    </div>
  );
}
