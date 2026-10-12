/* Studio Voting */
// Campaigns and contestants saved here are what /voting shows: one set of
// records (services/voting/votingStore.ts), with every figure computed.
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { campaignQueries, campaignsResource, organiserRequestsResource, useCollection } from "@/store/tanstackStore/queries/admin";
import StudioTable from "@/StudioDashboard/components/StudioTable";
import Modal from "@/components/ui/Modal";
import { formatUGX } from "@/utils/formatCurrency";
import VotingHeader from "@/StudioDashboard/pages/5.voting/sections/VotingHeader";
import VotingStatsGrid from "@/StudioDashboard/pages/5.voting/sections/VotingStatsGrid";
import CampaignForm from "@/StudioDashboard/pages/5.voting/sections/CampaignForm";
import CampaignDetail from "@/StudioDashboard/pages/5.voting/sections/CampaignDetail";
import CampaignStatus from "@/StudioDashboard/pages/5.voting/sections/CampaignStatus";
import OrganiserRequests from "@/StudioDashboard/pages/5.voting/sections/OrganiserRequests";

const day = (d) => new Date(`${d}T12:00:00+03:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export default function StudioVoting() {
  const campaigns = useCollection(campaignsResource);
  const requests = useCollection(organiserRequestsResource);
  const { data: stats } = useQuery(campaignQueries.stats());
  // Ids, not copies: the panels always show the latest figures after a save.
  const [openId, setOpenId] = useState(null);
  const [form, setForm] = useState(null); // { mode: "create" } | { mode: "edit", id }
  const open = campaigns.items.find((c) => c.id === openId) ?? null;
  const editing = form?.mode === "edit" ? campaigns.items.find((c) => c.id === form.id) : null;

  const save = async (values) => {
    if (form.mode === "edit") {
      await campaigns.update(form.id, values);
      setForm(null);
      return;
    }
    const created = await campaigns.create(values);
    setForm(null);
    setOpenId(created.id);
  };

  // Approving a request sets its campaign up now: a draft, linked to the request,
  // opened straight away so contestants can be added before publishing.
  const approveRequest = async (request) => {
    const today = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Kampala" });
    const created = await campaigns.create({
      title: request.campaignName || `${request.orgName} ${request.campaignType}`,
      description: request.description ?? "",
      category: "Acting",
      organizer: request.orgName,
      organizerBadge: "verified",
      image: "",
      startDate: request.start || today,
      endDate: request.start || today,
      votePriceUGX: 500,
      vipPriceUGX: 90000,
      vipDailyVotes: 10,
      vipTicketPerk: "",
      featured: false,
      requestId: request.id,
    });
    await requests.update(request.id, { status: "approved", campaignId: created.id });
    setOpenId(created.id);
    setForm({ mode: "edit", id: created.id });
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
      { id: "status", header: "Status", accessorFn: (c) => (c.publishStatus === "draft" ? "draft" : c.status), cell: ({ row }) => <CampaignStatus campaign={row.original} /> },
      { id: "dates", header: "Dates", accessorFn: (c) => c.startDate, cell: ({ row }) => <span className="text-sm text-text-secondary">{day(row.original.startDate)} – {day(row.original.endDate)}</span> },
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
          <button type="button" onClick={() => setOpenId(row.original.id)} className="min-h-11 cursor-pointer rounded-lg border border-brand/30 px-4 text-xs font-bold uppercase tracking-wider text-brand transition-colors hover:bg-brand/10">
            Manage
          </button>
        ),
      },
    ],
    [],
  );

  return (
    <div className="relative z-0 flex w-full justify-center overflow-hidden py-2">
      <div className="mx-auto w-full max-w-7xl">
        <VotingHeader onCreateCampaign={() => setForm({ mode: "create" })} />
        <VotingStatsGrid stats={stats} />
        <OrganiserRequests
          requests={requests.items}
          onApprove={approveRequest}
          onDecline={(r) => requests.update(r.id, { status: "declined" })}
          onReopen={(r) => requests.update(r.id, { status: "pending" })}
        />
        <h3 className="mb-4 text-sm font-bold uppercase tracking-widest text-text-primary">Campaigns</h3>
        <StudioTable columns={columns} data={campaigns.items} enablePagination pageSize={10} />
      </div>

      <Modal isOpen={Boolean(form)} onClose={() => setForm(null)} title={form?.mode === "edit" ? `Edit ${editing?.title ?? "campaign"}` : "New campaign"}>
        {form && (
          <CampaignForm
            key={form.mode === "edit" ? form.id : "new"}
            initial={editing ?? undefined}
            locked={Boolean(editing) && editing.status !== "upcoming"}
            submitLabel={form.mode === "edit" ? "Save changes" : "Create as draft"}
            onSubmit={save}
          />
        )}
      </Modal>
      <Modal isOpen={Boolean(open) && !form} onClose={() => setOpenId(null)} title={open?.title ?? "Campaign"}>
        <CampaignDetail
          campaign={open}
          onUpdate={(patch) => campaigns.update(open.id, patch)}
          onRemove={campaigns.remove}
          onEdit={() => setForm({ mode: "edit", id: open.id })}
          onClose={() => setOpenId(null)}
        />
      </Modal>
    </div>
  );
}
