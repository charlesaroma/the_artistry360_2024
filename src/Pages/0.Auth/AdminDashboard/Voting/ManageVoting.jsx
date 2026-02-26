import React, { useState, useMemo } from "react";
import { Icon } from "@iconify/react";
import {
  votingCampaigns as initialCampaigns,
  votingGlobalStats,
} from "./votingData";
import AdminTable from "../_shared/AdminTable";
import AdminModal from "../_shared/AdminModal";
import VotingHeader from "./VotingHeader";
import VotingStatsGrid from "./VotingStatsGrid";
import CampaignForm from "./CampaignForm";
import CampaignDetail from "./CampaignDetail";

const ManageVoting = () => {
  {
    /* ─── State Management ─── */
  }
  const [campaigns, setCampaigns] = useState(initialCampaigns);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    end: "",
    status: "Live",
  });

  {
    /* ─── Handlers ─── */
  }
  const handleCreate = (e) => {
    e.preventDefault();
    setCampaigns((prev) => [
      {
        id: `camp_${Date.now().toString().slice(-3)}`,
        title: formData.title,
        status: formData.status,
        participants: 0,
        votes: 0,
        revenue: "UGX 0",
        end: formData.end,
      },
      ...prev,
    ]);
    setIsCreateOpen(false);
    setFormData({ title: "", end: "", status: "Live" });
  };

  const toggleStatus = (id) => {
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, status: c.status === "Live" ? "Completed" : "Live" }
          : c,
      ),
    );
  };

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
        header: "Admin",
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
              onClick={() => toggleStatus(row.original.id)}
              className="p-2 text-text-muted hover:text-warning hover:bg-warning-muted rounded-lg transition-colors cursor-pointer"
              title="Toggle Status"
            >
              <Icon
                icon={
                  row.original.status === "Live"
                    ? "mdi:pause-circle-outline"
                    : "mdi:play-circle-outline"
                }
                className="w-5 h-5"
              />
            </button>
          </div>
        ),
      },
    ],
    [],
  );

  return (
    <div className="w-full flex justify-center py-2 relative z-0">
      {/* ─── Background Elements ─── */}
      <div className="absolute inset-0 z-[-1] pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-success/5 rounded-full blur-[100px]"></div>
      </div>

      {/* ─── Main Content ─── */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <VotingHeader onCreateCampaign={() => setIsCreateOpen(true)} />
        <VotingStatsGrid stats={votingGlobalStats} />
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-text-primary font-bold tracking-widest uppercase text-sm">
            Campaign Directory
          </h3>
        </div>
        <AdminTable
          columns={columns}
          data={campaigns}
          enablePagination={true}
          pageSize={10}
        />
      </div>

      {/* ─── Modals ─── */}
      <AdminModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Create New Campaign"
      >
        <CampaignForm
          formData={formData}
          setFormData={setFormData}
          onSubmit={handleCreate}
        />
      </AdminModal>
      <AdminModal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        title={selectedCampaign?.title || "Campaign Details"}
      >
        <CampaignDetail
          campaign={selectedCampaign}
          onToggleStatus={toggleStatus}
          onClose={() => setIsDetailOpen(false)}
        />
      </AdminModal>
    </div>
  );
};

export default ManageVoting;
