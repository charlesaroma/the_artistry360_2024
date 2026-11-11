/* Voting › Campaign Votes */
// Where every vote in one campaign came from: totals by source, the check
// that each contestant's total matches its records, every VIP pass and how
// far its automatic daily votes have got, and every vote, newest first. Voter names and emails show for Super Admin and Moderator only;
// other roles see a short voter id. No payment details exist to show: a paid
// vote is known by PesaPal's reference and transaction id.
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { ArrowLeft, Download } from "lucide-react";

import { campaignQueries } from "@/store/tanstackStore/queries/admin";
import PageHeader from "@/components/dashboard/PageHeader";
import PageLoader from "@/components/ui/PageLoader";
import Button from "@/components/ui/Button";
import { downloadCsv } from "@/utils/csv";
import { formatUGX } from "@/utils/formatCurrency";
import { paidAt } from "@/components/dashboard/payments/paymentFields";
import { VOTE_SOURCE } from "../shared/voteFields";
import VoteBreakdown from "./sections/VoteBreakdown";
import VipPasses from "./sections/VipPasses";

const select = "min-h-11 cursor-pointer rounded-xl border border-border-subtle bg-surface-card px-3 text-sm text-text-primary";

const voterText = (v) => (v ? [v.name, v.email].filter(Boolean).join(" · ") || `Voter ${v.voterRef}` : "Not signed in");
// "VIP daily · automatic, day 4" for the votes a VIP pass gave by itself.
const typeText = (v) => (v.auto ? `${VOTE_SOURCE[v.type].label} · automatic, day ${v.day}` : VOTE_SOURCE[v.type].label);

export default function CampaignVotes() {
  const { id } = useParams();
  const [filters, setFilters] = useState({ type: "", participantId: "" });
  // One voter's votes, from a VIP pass's History: { memberId, label }.
  const [voter, setVoter] = useState(null);
  const [exporting, setExporting] = useState(false);
  const active = { ...(filters.type && { type: filters.type }), ...(filters.participantId && { participantId: filters.participantId }), ...(voter && { memberId: voter.memberId }) };
  const showHistory = (pass) => {
    setVoter({ memberId: pass.memberId, label: [pass.voter.name, pass.voter.email].filter(Boolean).join(" · ") || `Voter ${pass.voter.voterRef}` });
    setFilters({ type: "", participantId: "" });
    document.getElementById("every-vote")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const { data: campaigns = [] } = useQuery(campaignQueries.list());
  const summary = useQuery(campaignQueries.voteSummary(id));
  const votes = useInfiniteQuery(campaignQueries.votes(id, active));
  const campaign = campaigns.find((c) => c.id === id);
  const rows = votes.data?.pages.flatMap((p) => p.items) ?? [];
  const identities = votes.data?.pages[0]?.identities ?? false;

  // Every page, then the file. Large campaigns take a moment.
  const exportCsv = async () => {
    setExporting(true);
    try {
      let result = votes;
      while (result.hasNextPage) result = await result.fetchNextPage();
      const all = result.data?.pages.flatMap((p) => p.items) ?? [];
      downloadCsv(
        `votes-${(campaign?.title ?? id).replace(/[^\w-]+/g, "-").toLowerCase()}-${new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Kampala" })}.csv`,
        ["Date (Kampala)", "Contestant", "No.", "Type", "Votes", "Counted", "From", "Voter id", "PesaPal reference", "Transaction id", "Paid with", "Amount (UGX)"],
        all.map((v) => [paidAt(v.at), v.contestantName, v.contestantNumber ?? "", typeText(v), v.votes, v.status === "counted" ? "Yes" : "No (reversed)", voterText(v.voter), v.voter?.voterRef ?? "", v.reference ?? "", v.transactionId ?? "", v.method ?? "", v.amountUGX ?? ""]),
      );
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl">
      <Link to={`/studio/voting/campaigns?open=${id}`} className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-text-secondary hover:text-brand">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {campaign?.title ?? "Campaign"}
      </Link>
      <PageHeader title="Votes" description="Where every vote in this campaign came from. Totals are added up from the vote records themselves, then checked against each contestant's total.">
        <Button variant="ghost" onClick={exportCsv} loading={exporting} disabled={!rows.length}>
          {!exporting && <Download className="h-4 w-4" aria-hidden="true" />} Export CSV
        </Button>
      </PageHeader>

      {summary.isLoading ? (
        <PageLoader className="min-h-60" />
      ) : summary.data ? (
        <>
          <VoteBreakdown summary={summary.data} />

          {/* Per contestant */}
          <h2 className="mb-3 mt-8 text-sm font-bold uppercase tracking-widest text-text-primary">By contestant</h2>
          <div className="overflow-x-auto rounded-2xl border border-border-subtle">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="bg-surface-card text-left text-xs uppercase tracking-widest text-text-muted">
                <tr>
                  <th className="px-4 py-3">Contestant</th>
                  <th className="px-4 py-3 text-right">Free</th>
                  <th className="px-4 py-3 text-right">VIP daily</th>
                  <th className="px-4 py-3 text-right">Bought</th>
                  <th className="px-4 py-3 text-right">VIP instant</th>
                  <th className="px-4 py-3 text-right">Carried over</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3 text-right">Records</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle tabular-nums">
                {summary.data.contestants.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-3 text-text-primary">
                      <span className="mr-2 text-text-muted">No. {c.number}</span>
                      {c.fullName}
                    </td>
                    <td className="px-4 py-3 text-right text-text-secondary">{c.free.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right text-text-secondary">{c.vipDaily.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right text-text-secondary">{c.bought.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right text-text-secondary">{c.vipInstant.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right text-text-secondary">{c.imported.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right font-bold text-text-primary">{c.total.toLocaleString()}</td>
                    <td className={`px-4 py-3 text-right font-semibold ${c.matches ? "text-success" : "text-danger"}`}>
                      {c.matches ? "Match" : `Off by ${c.difference > 0 ? "+" : ""}${c.difference.toLocaleString()}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}

      <VipPasses campaignId={id} campaign={campaign} onHistory={showHistory} />

      {/* Every vote */}
      <div id="every-vote" className="mb-3 mt-8 flex scroll-mt-24 flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-sm font-bold uppercase tracking-widest text-text-primary">Every vote</h2>
          {voter && (
            <span className="inline-flex items-center gap-2 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-300">
              {voter.label}
              <button type="button" onClick={() => setVoter(null)} className="cursor-pointer text-text-secondary underline underline-offset-2 hover:text-text-primary">
                Show everyone
              </button>
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="sr-only" htmlFor="vote-type">Type</label>
          <select id="vote-type" className={select} value={filters.type} onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value }))}>
            <option value="">All types</option>
            {Object.entries(VOTE_SOURCE).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
          </select>
          <label className="sr-only" htmlFor="vote-contestant">Contestant</label>
          <select id="vote-contestant" className={select} value={filters.participantId} onChange={(e) => setFilters((f) => ({ ...f, participantId: e.target.value }))}>
            <option value="">All contestants</option>
            {summary.data?.contestants
              .slice()
              .sort((a, b) => a.number - b.number)
              .map((c) => <option key={c.id} value={c.id}>No. {c.number} · {c.fullName}</option>)}
          </select>
        </div>
      </div>
      {!identities && votes.data && (
        <p className="mb-3 text-xs text-text-muted">Voter names and emails are shown to Super Admins and Moderators only. The voter id tells repeat voters apart.</p>
      )}

      {votes.isLoading ? (
        <PageLoader className="min-h-40" />
      ) : rows.length === 0 ? (
        <p className="rounded-2xl border border-border-subtle bg-surface-card p-8 text-center text-sm text-text-muted">No votes match these filters yet.</p>
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-border-subtle">
            <table className="w-full min-w-[860px] text-sm">
              <thead className="bg-surface-card text-left text-xs uppercase tracking-widest text-text-muted">
                <tr>
                  <th className="px-4 py-3">When</th>
                  <th className="px-4 py-3">Contestant</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3 text-right">Votes</th>
                  <th className="px-4 py-3">From</th>
                  <th className="px-4 py-3">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {rows.map((v) => (
                  <tr key={`${v.type}-${v.id}`} className={v.status === "reversed" ? "opacity-60" : undefined}>
                    <td className="whitespace-nowrap px-4 py-3 text-text-secondary">{paidAt(v.at)}</td>
                    <td className="px-4 py-3 text-text-primary">
                      {v.contestantNumber !== null && <span className="mr-2 text-text-muted">No. {v.contestantNumber}</span>}
                      {v.contestantName}
                    </td>
                    <td className={`px-4 py-3 ${VOTE_SOURCE[v.type].tone}`}>{typeText(v)}</td>
                    <td className={`px-4 py-3 text-right font-mono font-bold tabular-nums ${v.status === "reversed" ? "text-text-muted line-through" : "text-text-primary"}`}>{v.votes.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <span className="block text-text-primary">{voterText(v.voter)}</span>
                      {v.voter && <span className="font-mono text-xs text-text-muted">Voter {v.voter.voterRef}</span>}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {v.reference ? (
                        <>
                          <span className="block font-mono text-text-primary">{v.reference}</span>
                          <span className="block text-text-muted">
                            {[v.transactionId && `Txn ${v.transactionId}`, v.method, formatUGX(v.amountUGX)].filter(Boolean).join(" · ")}
                          </span>
                          {v.status === "reversed" && <span className="font-semibold text-danger">Reversed: votes taken back</span>}
                        </>
                      ) : (
                        <span className="text-text-muted">Free</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {votes.hasNextPage && (
            <div className="mt-4 flex justify-center">
              <Button variant="ghost" onClick={() => votes.fetchNextPage()} loading={votes.isFetchingNextPage}>
                Show more
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
