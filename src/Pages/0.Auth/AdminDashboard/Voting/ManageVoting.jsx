import React, { useState, useMemo } from "react";
import { Icon } from "@iconify/react";
import {
  votingCampaigns as initialCampaigns,
  votingGlobalStats,
} from "./votingData";
import AdminTable from "../_shared/AdminTable";

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      ></div>
      <div className="relative w-full max-w-lg bg-surface-elevated border border-border-subtle rounded-2xl shadow-2xl z-10 max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-border-subtle sticky top-0 bg-surface-elevated z-10">
          <h2 className="text-text-primary font-bold text-lg">{title}</h2>
          <button
            onClick={onClose}
            className="text-text-muted hover:text-text-primary cursor-pointer"
          >
            <Icon icon="mdi:close" className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

const ManageVoting = () => {
  const [campaigns, setCampaigns] = useState(initialCampaigns);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    end: "",
    status: "Live",
  });

  const inputClass =
    "w-full bg-surface-primary border border-border-subtle text-text-primary text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-brand transition-colors";
  const labelClass =
    "text-text-secondary text-xs font-bold uppercase tracking-widest mb-1";

  const handleCreate = (e) => {
    e.preventDefault();
    const newCampaign = {
      id: `camp_${Date.now().toString().slice(-3)}`,
      title: formData.title,
      status: formData.status,
      participants: 0,
      votes: 0,
      revenue: "$0.00",
      end: formData.end,
    };
    setCampaigns((prev) => [newCampaign, ...prev]);
    setIsCreateOpen(false);
    setFormData({ title: "", end: "", status: "Live" });
  };

  const openDetail = (campaign) => {
    setSelectedCampaign(campaign);
    setIsDetailOpen(true);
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
              onClick={() => openDetail(row.original)}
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
      <div className="absolute inset-0 z-[-1] pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-success/5 rounded-full blur-[100px]"></div>
      </div>

      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h1 className="text-3xl font-bold text-text-primary mb-2">
              Manage Voting Events
            </h1>
            <p className="text-text-muted text-sm">
              Create campaigns, assign talent participants, and monitor premium
              voting revenue.
            </p>
          </div>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="flex items-center gap-2 bg-success text-surface-primary px-6 py-3 rounded-xl font-bold text-sm tracking-wide hover:brightness-110 transition-all shadow-[0_0_15px_rgba(34,197,94,0.3)] cursor-pointer"
          >
            <Icon icon="mdi:bullhorn-outline" className="w-5 h-5" />
            <span>Create Campaign</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {votingGlobalStats.map((stat, idx) => (
            <div
              key={idx}
              className="bg-surface-card border border-border-subtle p-6 rounded-2xl flex items-center justify-between"
            >
              <div className="flex flex-col">
                <span className="text-text-muted text-xs font-bold uppercase tracking-widest mb-2">
                  {stat.label}
                </span>
                <span className="text-text-primary text-3xl font-bold">
                  {stat.value}
                </span>
              </div>
              <div className={`p-4 rounded-full ${stat.bgClass} border`}>
                <Icon
                  icon={stat.icon}
                  className={`w-8 h-8 ${stat.colorClass}`}
                />
              </div>
            </div>
          ))}
        </div>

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

      {/* ── Create Campaign Modal ── */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Create New Campaign"
      >
        <form onSubmit={handleCreate} className="flex flex-col gap-5">
          <div className="flex flex-col">
            <label className={labelClass}>Campaign Title</label>
            <input
              className={inputClass}
              value={formData.title}
              onChange={(e) =>
                setFormData((p) => ({ ...p, title: e.target.value }))
              }
              required
              placeholder="e.g. Rising Star Challenge"
            />
          </div>
          <div className="flex flex-col">
            <label className={labelClass}>End Date</label>
            <input
              type="date"
              className={inputClass + " cursor-pointer"}
              value={formData.end}
              onChange={(e) =>
                setFormData((p) => ({ ...p, end: e.target.value }))
              }
              required
            />
          </div>
          <div className="flex flex-col">
            <label className={labelClass}>Initial Status</label>
            <select
              className={inputClass + " cursor-pointer"}
              value={formData.status}
              onChange={(e) =>
                setFormData((p) => ({ ...p, status: e.target.value }))
              }
            >
              <option value="Live">Live</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
          <button
            type="submit"
            className="w-full bg-success text-surface-primary py-3 rounded-xl font-bold text-sm uppercase tracking-widest hover:brightness-110 transition-all cursor-pointer mt-2"
          >
            Launch Campaign
          </button>
        </form>
      </Modal>

      {/* ── Campaign Detail Modal ── */}
      <Modal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        title={selectedCampaign?.title || "Campaign Details"}
      >
        {selectedCampaign && (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-surface-card border border-border-subtle rounded-xl p-4">
                <span className="text-text-muted text-xs uppercase tracking-widest font-bold block mb-1">
                  Status
                </span>
                <span
                  className={`text-sm font-bold ${selectedCampaign.status === "Live" ? "text-success" : "text-text-muted"}`}
                >
                  {selectedCampaign.status}
                </span>
              </div>
              <div className="bg-surface-card border border-border-subtle rounded-xl p-4">
                <span className="text-text-muted text-xs uppercase tracking-widest font-bold block mb-1">
                  End Date
                </span>
                <span className="text-sm text-text-primary">
                  {selectedCampaign.end}
                </span>
              </div>
              <div className="bg-surface-card border border-border-subtle rounded-xl p-4">
                <span className="text-text-muted text-xs uppercase tracking-widest font-bold block mb-1">
                  Participants
                </span>
                <span className="text-sm text-text-primary font-bold">
                  {selectedCampaign.participants}
                </span>
              </div>
              <div className="bg-surface-card border border-border-subtle rounded-xl p-4">
                <span className="text-text-muted text-xs uppercase tracking-widest font-bold block mb-1">
                  Total Votes
                </span>
                <span className="text-sm font-mono text-text-primary">
                  {selectedCampaign.votes.toLocaleString()}
                </span>
              </div>
            </div>
            <div className="bg-success/10 border border-success/20 rounded-xl p-4 flex items-center justify-between">
              <span className="text-success text-xs uppercase tracking-widest font-bold">
                Premium Revenue
              </span>
              <span className="text-success text-xl font-bold font-mono">
                {selectedCampaign.revenue}
              </span>
            </div>
            <button
              onClick={() => {
                toggleStatus(selectedCampaign.id);
                setIsDetailOpen(false);
              }}
              className="w-full py-3 border border-border-subtle rounded-xl text-text-primary font-bold text-sm hover:bg-surface-card transition-colors cursor-pointer mt-2"
            >
              {selectedCampaign.status === "Live"
                ? "End Campaign"
                : "Reactivate Campaign"}
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ManageVoting;
