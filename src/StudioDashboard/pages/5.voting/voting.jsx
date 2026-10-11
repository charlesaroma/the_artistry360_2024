import { useCallback, useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { campaignQueries, campaignsResource, organiserRequestsResource, useCollection } from "@/store/tanstackStore/queries/admin";
import StudioTable from "@/StudioDashboard/components/StudioTable";
import Modal from "@/components/ui/Modal";
import VotingHeader from "@/StudioDashboard/pages/5.voting/sections/VotingHeader";
import VotingStatsGrid from "@/StudioDashboard/pages/5.voting/sections/VotingStatsGrid";
import CampaignForm from "@/StudioDashboard/pages/5.voting/sections/CampaignForm";
import CampaignDetail from "@/StudioDashboard/pages/5.voting/sections/CampaignDetail";
import OrganiserRequests from "@/StudioDashboard/pages/5.voting/sections/OrganiserRequests";
import Icon from "@/components/ui/Icon";
import { CirclePause, CirclePlay } from "lucide-react";

const StudioVoting = () => {
  {/* State */}
  const collection = useCollection(campaignsResource);
  const campaigns = collection.items;
  const { data: votingGlobalStats = [] } = useQuery(campaignQueries.stats());
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const requests = useCollection(organiserRequestsResource);
  // The organiser request a new campaign is being set up for, if any.
  const [fromRequest, setFromRequest] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    end: "",
    status: "Live",
    votePriceUGX: 500,
    vipPriceUGX: 90000,
    vipDailyVotes: 10,
  });

  {
    /* ─── Handlers ─── */
  }
  const handleCreate = async (e) => {
    e.preventDefault();
    const created = await collection.create({
      title: formData.title,
      status: formData.status,
      participants: 0,
      votes: 0,
      revenue: "UGX 0",
      end: formData.end,
      votePriceUGX: Number(formData.votePriceUGX) || 500,
      vipPriceUGX: Number(formData.vipPriceUGX) || 90000,
      vipDailyVotes: Number(formData.vipDailyVotes) || 10,
    });
    if (fromRequest) await requests.update(fromRequest.id, { status: "approved", campaignId: created?.id });
    closeCreate();
  };

  const defaultFormData = { title: "", end: "", status: "Live", votePriceUGX: 500, vipPriceUGX: 90000, vipDailyVotes: 10 };

  const closeCreate = () => {
    setIsCreateOpen(false);
    setFromRequest(null);
    setFormData(defaultFormData);
  };

  // Approving a request means setting its campaign up now, pre-filled.
  const approveRequest = (request) => {
    setFromRequest(request);
    setFormData({ ...defaultFormData, title: request.campaignName || `${request.orgName} ${request.campaignType}` });
    setIsCreateOpen(true);
  };

  const { update } = collection;
  const toggleStatus = useCallback(
    (campaign) =>
      update(campaign.id, { status: campaign.status === "Live" ? "Completed" : "Live" }),
    [update],
  );

  {
    /* ─── TanStack Columns ─── */
  }
  const columns = useMemo(
    () => [
      {
        accessorKey: "title",
        header: "Campaign Name",
        meta: { cellClass: "text-sm font-bold text-text-primary" },
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ getValue }) => {
          const s = getValue();
          return (
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest flex items-center gap-2 w-fit ${s === "Live" ? "bg-success-muted text-success border border-success/20" : "bg-surface-card text-text-muted border border-border-subtle"}`}
            >
              {s === "Live" && (
                <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse"></div>
              )}
              {s}
            </span>
          );
        },
      },
      {
        accessorKey: "participants",
        header: "Enrollment",
        cell: ({ getValue }) => (
          <span className="text-sm text-text-secondary">
            {getValue()} Talents
          </span>
        ),
      },
      {
        accessorKey: "votes",
        header: "Total Votes",
        cell: ({ getValue }) => (
          <span className="text-sm font-mono text-text-secondary">
            {getValue().toLocaleString()}
          </span>
        ),
      },
      {
        accessorKey: "revenue",
        header: "Revenue",
        meta: {
          headerClass: "text-success",
          cellClass: "text-sm font-mono text-success font-bold",
        },
      },
      {
        accessorKey: "end",
        header: "End Date",
        meta: { cellClass: "text-sm text-text-muted" },
      },
      {
        id: "actions",
        header: "Actions",
        meta: {
          headerClass: "text-text-muted text-right",
          cellClass: "text-right",
        },
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-2">
            <button
              onClick={() => {
                setSelectedCampaign(row.original);
                setIsDetailOpen(true);
              }}
              className="text-xs font-bold text-brand border border-brand/30 px-4 py-2 rounded-lg hover:bg-brand/10 transition-colors cursor-pointer uppercase tracking-wider"
            >
              Manage
            </button>
            <button
              onClick={() => toggleStatus(row.original)}
              className="p-2 text-text-muted hover:text-warning hover:bg-warning-muted rounded-lg transition-colors cursor-pointer"
              title="Toggle Status"
            >
              <Icon
                icon={
                  row.original.status === "Live"
                    ? CirclePause
                    : CirclePlay
                }
                className="w-5 h-5"
              />
            </button>
          </div>
        ),
      },
    ],
    [toggleStatus],
  );

  return (
    <div className="w-full flex justify-center py-2 relative z-0 overflow-hidden">
      {/* ─── Background Elements ─── */}
      <div className="absolute inset-0 z-[-1] pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-success/5 rounded-full blur-[100px]"></div>
      </div>

      {/* ─── Main Content ─── */}
      <div className="w-full max-w-7xl mx-auto">
        <VotingHeader onCreateCampaign={() => setIsCreateOpen(true)} />
        <VotingStatsGrid stats={votingGlobalStats} />
        <OrganiserRequests
          requests={requests.items}
          onApprove={approveRequest}
          onDecline={(r) => requests.update(r.id, { status: "declined" })}
          onReopen={(r) => requests.update(r.id, { status: "pending" })}
        />
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-text-primary font-bold tracking-widest uppercase text-sm">
            Campaign Directory
          </h3>
        </div>
        <StudioTable
          columns={columns}
          data={campaigns}
          enablePagination={true}
          pageSize={10}
        />
      </div>

      {/* ─── Modals ─── */}
      <Modal
        isOpen={isCreateOpen}
        onClose={closeCreate}
        title={fromRequest ? `Set up ${fromRequest.orgName}'s campaign` : "Create New Campaign"}
      >
        <CampaignForm
          formData={formData}
          setFormData={setFormData}
          onSubmit={handleCreate}
        />
      </Modal>
      <Modal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        title={selectedCampaign?.title || "Campaign Details"}
      >
        <CampaignDetail
          campaign={selectedCampaign}
          onToggleStatus={toggleStatus}
          onUpdate={(data) => selectedCampaign && collection.update(selectedCampaign.id, data)}
          onClose={() => setIsDetailOpen(false)}
        />
      </Modal>
    </div>
  );
};

export default StudioVoting;
