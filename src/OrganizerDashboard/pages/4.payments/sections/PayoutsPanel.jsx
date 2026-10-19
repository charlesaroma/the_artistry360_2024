/* Payouts Panel */
import { useState } from "react";
import { BadgeCheck, Clock } from "lucide-react";

import Button from "@/components/ui/Button";
import { useAuth } from "@/store/context/AuthContext";
import { formatUGX } from "@/utils/formatCurrency";
import PayoutForm from "./PayoutForm";

const when = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/**
 * What each campaign owes the organiser (their share of completed payments),
 * what's been paid, and the button to ask for the rest once voting ends.
 */
export default function PayoutsPanel({ data, profile }) {
  const { organizer } = useAuth();
  const [asking, setAsking] = useState(null);
  const titles = new Map(data.campaigns.map((c) => [c.campaignId, c.title]));

  return (
    <section aria-labelledby="payouts-title" className="flex flex-col gap-4">
      <div>
        <h2 id="payouts-title" className="text-subheading font-bold">Payouts</h2>
        <p className="mt-1 text-sm text-text-muted">Your share is {data.sharePercent}% of the money your campaigns take through the platform, as agreed with The Artistry360.</p>
      </div>

      <ul className="grid gap-4 md:grid-cols-2">
        {data.campaigns.map((p) => (
          <li key={p.campaignId} className="flex flex-col gap-4 rounded-3xl border border-white/8 bg-surface-card/60 p-5">
            <p className="font-bold text-text-primary">{p.title}</p>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-text-muted">Revenue</dt><dd className="font-mono font-bold">{formatUGX(p.revenueUGX)}</dd></div>
              <div><dt className="text-text-muted">Your share ({p.sharePercent}%)</dt><dd className="font-mono font-bold">{formatUGX(p.shareUGX)}</dd></div>
              <div><dt className="text-text-muted">Paid to you</dt><dd className="font-mono font-bold text-success">{formatUGX(p.paidUGX)}</dd></div>
              <div><dt className="text-text-muted">Available</dt><dd className="font-mono font-bold text-brand">{formatUGX(p.availableUGX)}</dd></div>
            </dl>
            {p.canRequest ? (
              <Button onClick={() => setAsking(p)} className="btn-sm self-start">Request payout</Button>
            ) : (
              <p className="flex items-center gap-2 text-xs text-text-muted"><Clock className="h-3.5 w-3.5" aria-hidden="true" />{p.reason}</p>
            )}
          </li>
        ))}
      </ul>

      {data.requests.length > 0 && (
        <div className="rounded-3xl border border-white/8 bg-surface-card/60">
          <h3 className="border-b border-white/8 px-5 py-3 text-sm font-bold">Requests</h3>
          <ul className="divide-y divide-white/5">
            {data.requests.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 text-sm">
                <span className="min-w-0 flex-1 font-semibold text-text-primary">{titles.get(r.campaignId) ?? "Campaign"}</span>
                <span className="font-mono font-bold tabular-nums">{formatUGX(r.amountUGX)}</span>
                <span className="text-text-muted">{r.method} · {r.accountNumber}</span>
                {r.status === "paid" ? (
                  <span className="flex items-center gap-1.5 font-semibold text-success"><BadgeCheck className="h-4 w-4" aria-hidden="true" /> Paid {when(r.paidAt)} · {r.reference}</span>
                ) : (
                  <span className="flex items-center gap-1.5 font-semibold text-warning"><Clock className="h-4 w-4" aria-hidden="true" /> Requested {when(r.requestedAt)}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {asking && <PayoutForm payout={asking} defaults={{ accountName: organizer?.orgName ?? "", accountNumber: profile?.phone ?? "" }} onClose={() => setAsking(null)} />}
    </section>
  );
}
