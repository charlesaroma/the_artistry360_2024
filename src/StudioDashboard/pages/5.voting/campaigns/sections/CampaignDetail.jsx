/* Campaign Detail */
// One campaign: its figures (computed from real votes and payments), its
// lifecycle, and its contestants. Every action here changes /voting.
import { useState } from "react";
import { ExternalLink, Pencil } from "lucide-react";

import { useCampaignClosing } from "@/store/tanstackStore/queries/admin";
import { formatUGX } from "@/utils/formatCurrency";
import CampaignStatus from "../../shared/CampaignStatus";
import { statusOf } from "../../shared/campaignFields";
import ContestantsPanel from "./ContestantsPanel";
import OwnerPanel from "./OwnerPanel";

const day = (d) => new Date(`${d}T12:00:00+03:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

function Figure({ label, value, tone = "text-text-primary" }) {
  return (
    <div className="rounded-xl border border-border-subtle bg-surface-card p-4">
      <span className="mb-1 block text-xs font-bold uppercase tracking-widest text-text-muted">{label}</span>
      <span className={`font-mono text-lg font-bold tabular-nums ${tone}`}>{value}</span>
    </div>
  );
}

export default function CampaignDetail({ campaign, onUpdate, onRemove, onEdit, onClose }) {
  const { setClosed, busy } = useCampaignClosing();
  const [error, setError] = useState("");
  if (!campaign) return null;

  const status = statusOf(campaign);
  const run = async (action) => {
    setError("");
    try {
      await action();
    } catch (err) {
      setError(err.message);
    }
  };
  const btn = "flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border-subtle px-4 text-sm font-bold text-text-primary transition-colors hover:bg-surface-card disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <CampaignStatus campaign={campaign} />
        <span className="text-sm text-text-secondary">
          {campaign.startDate && campaign.endDate ? `${day(campaign.startDate)} – ${day(campaign.endDate)}` : "Dates not set"}
          {campaign.closedAt && " · ended early"}
        </span>
      </div>

      {/* Results so far */}
      <div className="grid grid-cols-2 gap-3">
        <Figure label="Votes" value={campaign.totalVotes.toLocaleString()} />
        <Figure label="Contestants" value={campaign.participants} />
        <Figure label="Revenue" value={formatUGX(campaign.revenueUGX)} tone="text-success" />
        <Figure label="VIP voters" value={campaign.vipVoters} tone="text-amber-400" />
      </div>
      <p className="-mt-2 text-xs text-text-muted">
        Paid votes {formatUGX(campaign.revenueFromVotesUGX)} · VIP {formatUGX(campaign.revenueFromVipUGX)}
        {campaign.importedRevenueUGX > 0 && ` · carried over ${formatUGX(campaign.importedRevenueUGX)}`}
        {status === "finished" && campaign.winner && ` · Winner: ${campaign.winner}`}
      </p>

      {/* Pricing */}
      <div className="grid grid-cols-3 gap-3 text-center">
        <Figure label="Vote" value={formatUGX(campaign.votePriceUGX)} />
        <Figure label="VIP" value={formatUGX(campaign.vipPriceUGX)} tone="text-amber-400" />
        <Figure label="VIP / day" value={campaign.vipDailyVotes} tone="text-amber-400" />
      </div>

      {error && <p role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>}

      {/* Actions: publish or unpublish, end or reopen voting, edit, and view it live. */}
      <div className="grid gap-2 sm:grid-cols-2">
        {campaign.publishStatus === "draft" ? (
          <button type="button" className={`${btn} border-brand bg-brand text-surface-primary hover:bg-brand-light`} onClick={() => run(() => onUpdate({ publishStatus: "published" }))}>
            Publish to /voting
          </button>
        ) : (
          <button type="button" className={btn} onClick={() => run(() => onUpdate({ publishStatus: "draft" }))}>
            Unpublish (back to draft)
          </button>
        )}
        {/* Ending early only applies while a published campaign is running. */}
        {campaign.publishStatus === "published" && status === "ongoing" && (
          <button type="button" className={btn} disabled={busy} onClick={() => run(() => setClosed(campaign.id, true))}>End voting now</button>
        )}
        {campaign.closedAt && (
          <button type="button" className={btn} disabled={busy} onClick={() => run(() => setClosed(campaign.id, false))}>Reopen voting</button>
        )}
        <button type="button" className={btn} onClick={onEdit}>
          <Pencil className="h-4 w-4" aria-hidden="true" /> Edit details
        </button>
        {campaign.publishStatus === "published" && (
          <a className={btn} href={`/voting/${campaign.id}`} target="_blank" rel="noreferrer">
            <ExternalLink className="h-4 w-4" aria-hidden="true" /> View on site
          </a>
        )}
      </div>

      <OwnerPanel campaign={campaign} />

      <ContestantsPanel campaignId={campaign.id} />

      {/* Delete: the service refuses a campaign with votes or payments, and the error shows above. */}
      <button
        type="button"
        className="min-h-11 cursor-pointer rounded-xl text-sm font-bold text-danger hover:bg-danger/10"
        onClick={() => run(async () => {
          await onRemove(campaign.id);
          onClose();
        })}
      >
        Delete campaign
      </button>
    </div>
  );
}
