/* VIP Passes */
// Every VIP pass in the campaign and how far its automatic daily votes have
// got: who they go to, the day it's on, the votes given so far (the payment's
// instant votes included) and when the next arrive. History shows that
// voter's votes in the list below.
import { useQuery } from "@tanstack/react-query";
import { History } from "lucide-react";

import { campaignQueries } from "@/store/tanstackStore/queries/admin";
import { paidAt } from "@/components/dashboard/payments/paymentFields";

const STATE = {
  active: { label: "Active", tone: "bg-amber-400/15 text-amber-300" },
  finished: { label: "Finished", tone: "bg-white/10 text-text-secondary" },
  revoked: { label: "Revoked", tone: "bg-danger/15 text-danger" },
  waiting: { label: "Setting up", tone: "bg-white/10 text-text-muted" },
};

const voterText = (v) => [v.name, v.email].filter(Boolean).join(" · ") || `Voter ${v.voterRef}`;

export default function VipPasses({ campaignId, onHistory }) {
  const { data, isLoading } = useQuery(campaignQueries.vipPasses(campaignId));
  const passes = data?.items ?? [];
  if (isLoading || !passes.length) return null;
  const active = passes.filter((p) => p.state === "active").length;

  return (
    <>
      <div className="mb-3 mt-8 flex flex-wrap items-end justify-between gap-2">
        <h2 className="text-sm font-bold uppercase tracking-widest text-text-primary">VIP passes</h2>
        <p className="text-xs text-text-muted">
          {passes.length} pass{passes.length === 1 ? "" : "es"} · {active} still giving votes · each gives its daily votes automatically every 24 hours until voting closes
        </p>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-border-subtle">
        <table className="w-full min-w-[860px] text-sm">
          <thead className="bg-surface-card text-left text-xs uppercase tracking-widest text-text-muted">
            <tr>
              <th className="px-4 py-3">Voter</th>
              <th className="px-4 py-3">Votes go to</th>
              <th className="px-4 py-3 text-right">Day</th>
              <th className="px-4 py-3 text-right">Votes given</th>
              <th className="px-4 py-3">Next votes</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"><span className="sr-only">History</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {passes.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3">
                  <span className="block text-text-primary">{voterText(p.voter)}</span>
                  <span className="font-mono text-xs text-text-muted">Voter {p.voter.voterRef} · since {paidAt(p.since)}</span>
                </td>
                <td className="px-4 py-3 text-text-primary">
                  {p.contestantName ? (
                    <>
                      {p.contestantNumber !== null && <span className="mr-2 text-text-muted">No. {p.contestantNumber}</span>}
                      {p.contestantName}
                    </>
                  ) : (
                    <span className="text-text-muted">Not chosen</span>
                  )}
                  <span className="block text-xs text-text-muted">{p.dailyVotes} a day</span>
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums text-text-secondary">{p.day ?? "–"}</td>
                <td className="px-4 py-3 text-right font-mono font-bold tabular-nums text-text-primary">{p.votesGiven?.toLocaleString() ?? "–"}</td>
                <td className="whitespace-nowrap px-4 py-3 text-text-secondary">{p.nextCreditAt ? paidAt(p.nextCreditAt) : "–"}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATE[p.state].tone}`}>{STATE[p.state].label}</span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button type="button" onClick={() => onHistory(p)} className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-brand hover:bg-white/5">
                    <History className="h-4 w-4" aria-hidden="true" /> History
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
