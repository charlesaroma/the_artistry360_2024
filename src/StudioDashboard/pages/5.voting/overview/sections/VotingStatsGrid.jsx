/* Voting Stats */
// Totals across every campaign, computed from the same records /voting uses.
import { Banknote, Users, Vote, Radio } from "lucide-react";

import Icon from "@/components/ui/Icon";
import { formatUGXCompact } from "@/utils/formatCurrency";

export default function VotingStatsGrid({ stats }) {
  // No tiles until the stats arrive.
  const tiles = stats
    ? [
        { label: "Total votes", value: stats.totalVotes.toLocaleString(), detail: "all campaigns", icon: Vote, tone: "text-brand", bg: "bg-brand/10 border-brand/30" },
        { label: "Revenue", value: formatUGXCompact(stats.revenueUGX), detail: "paid votes and VIP", icon: Banknote, tone: "text-success", bg: "bg-success/10 border-success/30" },
        { label: "Live now", value: stats.live, detail: `${stats.upcoming} upcoming · ${stats.drafts} drafts`, icon: Radio, tone: "text-info", bg: "bg-info/10 border-info/30" },
        { label: "Contestants", value: stats.contestants.toLocaleString(), detail: `${stats.ended} campaigns ended`, icon: Users, tone: "text-warning", bg: "bg-warning/10 border-warning/30" },
      ]
    : [];

  return (
    <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {tiles.map((t) => (
        <div key={t.label} className="flex items-center justify-between rounded-2xl border border-border-subtle bg-surface-card p-6">
          <div className="flex flex-col">
            <span className="mb-2 text-xs font-bold uppercase tracking-widest text-text-muted">{t.label}</span>
            <span className="text-3xl font-bold tabular-nums text-text-primary">{t.value}</span>
            <span className="mt-1 text-xs text-text-muted">{t.detail}</span>
          </div>
          <div className={`rounded-full border p-4 ${t.bg}`}>
            <Icon icon={t.icon} className={`h-7 w-7 ${t.tone}`} />
          </div>
        </div>
      ))}
    </div>
  );
}
