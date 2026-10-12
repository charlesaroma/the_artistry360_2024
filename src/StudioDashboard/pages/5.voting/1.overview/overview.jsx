/* Voting › Overview */
// Voting at a glance: totals across every campaign, what is live now, and
// what needs someone (requests to review, drafts to finish, endings).
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { campaignQueries, campaignsResource, organiserRequestsResource, useCollection } from "@/store/tanstackStore/queries/admin";
import PageHeader from "@/StudioDashboard/components/PageHeader";
import Panel from "@/StudioDashboard/components/Panel";
import { formatUGX } from "@/utils/formatCurrency";
import { timeLeftLabel } from "@/utils/voting";
import VotingStatsGrid from "@/StudioDashboard/pages/5.voting/1.overview/sections/VotingStatsGrid";

export default function VotingOverview() {
  const { data: stats } = useQuery(campaignQueries.stats());
  const campaigns = useCollection(campaignsResource);
  const requests = useCollection(organiserRequestsResource);

  const live = campaigns.items.filter((c) => c.publishStatus === "published" && c.status === "ongoing").sort((a, b) => a.endDate.localeCompare(b.endDate));
  const max = Math.max(1, ...live.map((c) => c.totalVotes));
  const pending = requests.items.filter((r) => r.status === "pending").length;
  const drafts = campaigns.items.filter((c) => c.publishStatus === "draft").length;

  const attention = [
    { n: pending, label: ["organiser request to review", "organiser requests to review"], to: "/studio/voting/requests" },
    { n: drafts, label: ["draft to finish and publish", "drafts to finish and publish"], to: "/studio/voting/campaigns?status=draft" },
    { n: stats?.pendingPayments ?? 0, label: ["payment waiting for PesaPal", "payments waiting for PesaPal"], to: "/studio/voting/transactions?status=pending" },
    { n: stats?.endingSoon ?? 0, label: ["campaign ending within 48 hours", "campaigns ending within 48 hours"], to: "/studio/voting/campaigns?status=ongoing" },
  ].filter((a) => a.n > 0);

  return (
    <div className="mx-auto w-full max-w-7xl">
      <PageHeader eyebrow="Voting" title="Overview" description="Totals across every campaign, and what's happening now.">
        <Link to="/studio/voting/campaigns?new=1" className="btn btn-primary px-4 py-2">
          <Plus className="h-4 w-4" aria-hidden="true" /> New campaign
        </Link>
      </PageHeader>

      <VotingStatsGrid stats={stats} />

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <Panel title="Live now" action={{ label: "All campaigns", to: "/studio/voting/campaigns" }} className="h-full">
            {live.length === 0 ? (
              <p className="text-sm text-text-muted">No campaigns are live.</p>
            ) : (
              <ul className="flex flex-col gap-5">
                {live.map((c) => (
                  <li key={c.id}>
                    <Link to={`/studio/voting/campaigns?open=${c.id}`} className="group block">
                      <div className="mb-1.5 flex items-baseline justify-between gap-3">
                        <span className="truncate text-sm font-semibold text-text-primary group-hover:text-brand">{c.title}</span>
                        <span className="shrink-0 text-xs tabular-nums text-text-muted">
                          {c.totalVotes.toLocaleString()} votes · {formatUGX(c.revenueUGX)} · {timeLeftLabel(c.endDate)}
                        </span>
                      </div>
                      {/* A single-series magnitude bar; the numbers beside it carry the value */}
                      <div className="h-1.5 overflow-hidden rounded-full bg-border-default" aria-hidden="true">
                        <div className="h-full rounded-full bg-brand" style={{ width: `${(c.totalVotes / max) * 100}%` }} />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
        <Panel title="Needs attention" className="h-full">
          {attention.length === 0 ? (
            <p className="text-sm text-text-muted">Nothing waiting.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {attention.map((a) => (
                <li key={a.to}>
                  <Link to={a.to} className="flex min-h-11 items-center gap-3 rounded-xl px-3 hover:bg-white/5">
                    <span className="grid h-7 min-w-7 place-items-center rounded-full bg-warning px-2 text-xs font-bold text-surface-primary">{a.n}</span>
                    <span className="text-sm text-text-primary">{a.label[a.n === 1 ? 0 : 1]}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
