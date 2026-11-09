/* Voting › Campaigns */
// Every campaign, by status. What is saved here is what /voting shows.
// Deep links: ?status=draft|ongoing|upcoming|finished filters the table,
// ?open=<id> opens a campaign, &edit=1 its form, ?new=1 the new-campaign form.
import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Plus } from "lucide-react";

import { campaignsResource, useCollection } from "@/store/tanstackStore/queries/admin";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import PageHeader from "@/components/dashboard/PageHeader";
import DataTable from "@/components/dashboard/DataTable";
import { formatUGX } from "@/utils/formatCurrency";
import CampaignForm from "@/StudioDashboard/pages/5.voting/campaigns/sections/CampaignForm";
import CampaignDetail from "@/StudioDashboard/pages/5.voting/campaigns/sections/CampaignDetail";
import CampaignStatus from "@/StudioDashboard/pages/5.voting/shared/CampaignStatus";
import { statusOf } from "@/StudioDashboard/pages/5.voting/shared/campaignFields";

const TABS = [
  { id: "all", label: "All" },
  { id: "ongoing", label: "Live" },
  { id: "upcoming", label: "Upcoming" },
  { id: "draft", label: "Drafts" },
  { id: "finished", label: "Ended" },
];

const day = (d) => new Date(`${d}T12:00:00+03:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export default function VotingCampaigns() {
  const campaigns = useCollection(campaignsResource);
  const [params, setParams] = useSearchParams();
  const tab = TABS.some((t) => t.id === params.get("status")) ? params.get("status") : "all";
  const openId = params.get("open");
  const editing = params.get("edit") === "1";
  const creating = params.get("new") === "1";

  // The URL holds what's open, so a link from the Overview or Requests lands here.
  // setParams builds on the address it was made with, so this is remade with it.
  const setParam = useCallback(
    (changes) =>
      setParams((p) => {
        for (const [k, v] of Object.entries(changes)) v == null ? p.delete(k) : p.set(k, v);
        return p;
      }),
    [setParams],
  );
  const open = campaigns.items.find((c) => c.id === openId) ?? null;
  const rows = tab === "all" ? campaigns.items : campaigns.items.filter((c) => statusOf(c) === tab);
  const count = (id) => (id === "all" ? campaigns.items.length : campaigns.items.filter((c) => statusOf(c) === id).length);

  const save = async (values) => {
    if (creating) {
      const created = await campaigns.create(values);
      setParam({ new: null, open: created.id });
      return;
    }
    await campaigns.update(openId, values);
    setParam({ edit: null });
  };

  const columns = useMemo(
    () => [
      {
        accessorKey: "title",
        header: "Campaign",
        cell: ({ row }) => (
          <span className="flex flex-col">
            <span className="text-sm font-bold text-text-primary">{row.original.title}</span>
            <span className="text-xs text-text-muted">{row.original.organizer}</span>
          </span>
        ),
      },
      { id: "status", header: "Status", accessorFn: statusOf, cell: ({ row }) => <CampaignStatus campaign={row.original} /> },
      { id: "dates", header: "Dates", accessorFn: (c) => c.startDate, cell: ({ row }) => <span className="text-sm text-text-secondary">{row.original.startDate && row.original.endDate ? `${day(row.original.startDate)} – ${day(row.original.endDate)}` : "Dates not set"}</span> },
      { accessorKey: "participants", header: "Contestants", meta: { cellClass: "text-sm tabular-nums text-text-secondary" } },
      { accessorKey: "totalVotes", header: "Votes", cell: ({ getValue }) => <span className="font-mono text-sm tabular-nums text-text-secondary">{getValue().toLocaleString()}</span> },
      {
        accessorKey: "revenueUGX",
        header: "Revenue",
        meta: { headerClass: "text-success" },
        cell: ({ getValue }) => <span className="font-mono text-sm font-bold tabular-nums text-success">{formatUGX(getValue())}</span>,
      },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        meta: { cellClass: "text-right" },
        cell: ({ row }) => (
          <button type="button" onClick={() => setParam({ open: row.original.id, new: null, edit: null })} className="min-h-11 cursor-pointer rounded-lg border border-brand/30 px-4 text-xs font-bold uppercase tracking-wider text-brand transition-colors hover:bg-brand/10">
            Manage
          </button>
        ),
      },
    ],
    // Remade with setParam: an older one would write back the address the page loaded with.
    [setParam],
  );

  return (
    <div className="mx-auto w-full max-w-7xl">
      <PageHeader title="Campaigns" description="Every campaign and its contestants. Published campaigns show on /voting; drafts stay here.">
        <Button onClick={() => setParam({ new: "1", open: null, edit: null })}>
          <Plus className="h-4 w-4" aria-hidden="true" /> New campaign
        </Button>
      </PageHeader>

      {/* Status Tabs: written to ?status= so the view can be linked. */}
      <div role="tablist" aria-label="Filter by status" className="mb-6 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setParam({ status: t.id === "all" ? null : t.id })}
            className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-bold transition-colors ${tab === t.id ? "border-brand bg-brand/15 text-brand" : "border-border-subtle text-text-secondary hover:text-text-primary"}`}
          >
            {t.label}
            <span className="rounded-full bg-white/5 px-2 text-xs tabular-nums">{count(t.id)}</span>
          </button>
        ))}
      </div>

      <DataTable columns={columns} data={rows} resetKey={tab} noun="campaigns" search={{ placeholder: "Search campaigns or organisers", text: (c) => [c.title, c.organizer, c.category] }} emptyText={tab === "all" ? "No campaigns yet. Create one, or approve an organiser request." : "No campaigns with this status."} />

      {/* Campaign Form: new, or editing the open campaign. */}
      <Modal isOpen={creating || (editing && Boolean(open))} onClose={() => setParam({ new: null, edit: null })} title={creating ? "New campaign" : `Edit ${open?.title ?? "campaign"}`}>
        {(creating || (editing && open)) && (
          <CampaignForm
            key={creating ? "new" : open.id}
            initial={creating ? undefined : open}
            // Once voting has opened, a price change only reaches new purchases; the form says so.
            live={!creating && open.status !== "upcoming"}
            submitLabel={creating ? "Create as draft" : "Save changes"}
            onSubmit={save}
          />
        )}
      </Modal>
      {/* Campaign Detail: figures, publish controls and contestants. */}
      <Modal isOpen={Boolean(open) && !editing && !creating} onClose={() => setParam({ open: null })} title={open?.title ?? "Campaign"}>
        <CampaignDetail
          campaign={open}
          onUpdate={(patch) => campaigns.update(open.id, patch)}
          onRemove={campaigns.remove}
          onEdit={() => setParam({ edit: "1" })}
          onClose={() => setParam({ open: null })}
        />
      </Modal>
    </div>
  );
}
