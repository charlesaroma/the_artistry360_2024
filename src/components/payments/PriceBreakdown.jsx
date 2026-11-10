/* Price Breakdown */
// What the payer will be asked for: the price, the fee on top, the total.
import { FEE_LABEL } from "@/utils/charges";

const ugx = (n) => `UGX ${n.toLocaleString("en-UG")}`;

export default function PriceBreakdown({ label = "Price", charges, className = "" }) {
  const { priceUGX, chargesUGX, totalUGX } = charges;
  return (
    <dl className={`flex flex-col gap-1.5 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm ${className}`}>
      <div className="flex items-baseline justify-between">
        <dt className="text-text-secondary">{label}</dt>
        <dd className="font-mono text-text-primary">{ugx(priceUGX)}</dd>
      </div>
      <div className="flex items-baseline justify-between">
        <dt className="text-text-secondary" title="PesaPal's payment fee and platform maintenance">{FEE_LABEL}</dt>
        <dd className="font-mono text-text-primary">{ugx(chargesUGX)}</dd>
      </div>
      <div className="mt-1 flex items-baseline justify-between border-t border-white/10 pt-2">
        <dt className="font-semibold text-text-primary">Total</dt>
        <dd className="font-mono text-lg font-bold text-text-primary">{ugx(totalUGX)}</dd>
      </div>
    </dl>
  );
}
