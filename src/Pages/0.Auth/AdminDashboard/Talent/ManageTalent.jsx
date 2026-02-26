import React, { useState, useMemo } from "react";
import { Icon } from "@iconify/react";
import { talentRoster as initialTalentRoster } from "./talentData";
import AdminTable from "../_shared/AdminTable";

// ─── Reusable Modal Shell ───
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

const ManageTalent = () => {
  const [globalFilter, setGlobalFilter] = useState("");
  const [talents, setTalents] = useState(initialTalentRoster);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedTalent, setSelectedTalent] = useState(null);
  const [formData, setFormData] = useState({
    id: "",
    publicName: "",
    realName: "",
    status: "Active",
    recentProject: "",
  });

  const resetForm = () =>
    setFormData({
      id: "",
      publicName: "",
      realName: "",
      status: "Active",
      recentProject: "",
    });

  const openAdd = () => {
    resetForm();
    setIsAddModalOpen(true);
  };
  const openEdit = (talent) => {
    setFormData({ ...talent });
    setSelectedTalent(talent);
    setIsEditModalOpen(true);
  };
  const openDelete = (talent) => {
    setSelectedTalent(talent);
    setIsDeleteModalOpen(true);
  };

  const handleAdd = (e) => {
    e.preventDefault();
    const newTalent = {
      ...formData,
      id: `T${Date.now().toString().slice(-3)}`,
    };
    setTalents((prev) => [newTalent, ...prev]);
    setIsAddModalOpen(false);
    resetForm();
  };

  const handleEdit = (e) => {
    e.preventDefault();
    setTalents((prev) =>
      prev.map((t) => (t.id === selectedTalent.id ? { ...formData } : t)),
    );
    setIsEditModalOpen(false);
    resetForm();
  };

  const handleDelete = () => {
    setTalents((prev) => prev.filter((t) => t.id !== selectedTalent.id));
    setIsDeleteModalOpen(false);
    setSelectedTalent(null);
  };

  const handleExportCSV = () => {
    const headers = ["ID,Public Alias,Real Name,Status,Recent Project"];
    const rows = talents.map(
      (t) =>
        `${t.id},${t.publicName},${t.realName},${t.status},${t.recentProject}`,
    );
    const csv = [...headers, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "artistry360_talent_roster.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const inputClass =
    "w-full bg-surface-primary border border-border-subtle text-text-primary text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-brand transition-colors";
  const labelClass =
    "text-text-secondary text-xs font-bold uppercase tracking-widest mb-1";

  // ─── TanStack Columns ───
  const columns = useMemo(
    () => [
      {
        accessorKey: "id",
        header: "Talent ID",
        meta: { cellClass: "text-sm font-mono text-text-secondary" },
      },
      {
        accessorKey: "publicName",
        header: "Public Alias",
        meta: { cellClass: "text-sm font-bold text-text-primary" },
      },
      {
        accessorKey: "realName",
        header: () => (
          <span className="flex items-center gap-1">
            <Icon icon="mdi:eye-off-outline" className="w-4 h-4" />
            Real Name (Private)
          </span>
        ),
        meta: {
          headerClass: "text-brand",
          cellClass:
            "text-sm text-text-muted group-hover:text-text-primary transition-colors",
        },
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ getValue }) => {
          const s = getValue();
          const c =
            s === "Active"
              ? "bg-success-muted text-success border-success/20"
              : s === "Inactive"
                ? "bg-danger-muted text-danger border-danger/20"
                : "bg-warning-muted text-warning border-warning/20";
          return (
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest border ${c}`}
            >
              {s}
            </span>
          );
        },
      },
      {
        accessorKey: "recentProject",
        header: "Recent Project",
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
              onClick={() => openEdit(row.original)}
              className="p-2 text-text-muted hover:text-text-primary hover:bg-surface-card rounded-lg transition-colors cursor-pointer"
              title="Edit"
            >
              <Icon icon="mdi:pencil-outline" className="w-5 h-5" />
            </button>
            <button
              onClick={() =>
                window.open(`/profile/${row.original.id}`, "_blank")
              }
              className="p-2 text-text-muted hover:text-brand hover:bg-brand/10 rounded-lg transition-colors cursor-pointer"
              title="View Public Profile"
            >
              <Icon icon="mdi:link-variant" className="w-5 h-5" />
            </button>
            <button
              onClick={() => openDelete(row.original)}
              className="p-2 text-text-muted hover:text-danger hover:bg-danger-muted rounded-lg transition-colors cursor-pointer"
              title="Remove"
            >
              <Icon icon="mdi:delete-outline" className="w-5 h-5" />
            </button>
          </div>
        ),
      },
    ],
    [],
  );

  // ─── Form Fields (shared by Add/Edit) ───
  const TalentForm = ({ onSubmit, submitLabel }) => (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <div className="flex flex-col">
        <label className={labelClass}>Public Alias</label>
        <input
          className={inputClass}
          value={formData.publicName}
          onChange={(e) =>
            setFormData((p) => ({ ...p, publicName: e.target.value }))
          }
          required
          placeholder="e.g. Elena R."
        />
      </div>
      <div className="flex flex-col">
        <label className={labelClass}>Real Name (Private)</label>
        <input
          className={inputClass}
          value={formData.realName}
          onChange={(e) =>
            setFormData((p) => ({ ...p, realName: e.target.value }))
          }
          required
          placeholder="e.g. Elena Rodriguez"
        />
      </div>
      <div className="flex flex-col">
        <label className={labelClass}>Status</label>
        <select
          className={inputClass + " cursor-pointer"}
          value={formData.status}
          onChange={(e) =>
            setFormData((p) => ({ ...p, status: e.target.value }))
          }
        >
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Pending">Pending</option>
        </select>
      </div>
      <div className="flex flex-col">
        <label className={labelClass}>Recent Project</label>
        <input
          className={inputClass}
          value={formData.recentProject}
          onChange={(e) =>
            setFormData((p) => ({ ...p, recentProject: e.target.value }))
          }
          placeholder="e.g. Neon Nights"
        />
      </div>
      <button
        type="submit"
        className="w-full bg-brand text-surface-primary py-3 rounded-xl font-bold text-sm uppercase tracking-widest hover:bg-brand-light transition-colors cursor-pointer mt-2"
      >
        {submitLabel}
      </button>
    </form>
  );

  return (
    <div className="w-full flex justify-center py-2 relative z-0">
      <div className="absolute inset-0 z-[-1] pointer-events-none">
        <div className="absolute top-0 right-1/4 w-[300px] h-[300px] bg-brand/5 rounded-full blur-[80px]"></div>
      </div>
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h1 className="text-3xl font-bold text-text-primary mb-2">
              Manage Talent
            </h1>
            <p className="text-text-muted text-sm">
              View and manage actor profiles, privacy settings, and agency
              roster status.
            </p>
          </div>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 bg-brand text-surface-primary px-6 py-3 rounded-xl font-bold text-sm tracking-wide hover:bg-brand-light transition-colors shadow-[0_0_15px_rgba(246,125,18,0.3)] cursor-pointer"
          >
            <Icon icon="mdi:account-plus" className="w-5 h-5" />
            <span>Add New Talent</span>
          </button>
        </div>

        <div className="w-full bg-surface-card border border-border-subtle rounded-2xl p-4 flex flex-col sm:flex-row gap-4 justify-between items-center mb-6">
          <div className="relative w-full sm:w-96">
            <Icon
              icon="mdi:magnify"
              className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted w-5 h-5"
            />
            <input
              type="text"
              placeholder="Search by ID, Alias or Real Name..."
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
              className="w-full bg-surface-primary border border-border-subtle text-text-primary text-sm rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:border-brand transition-colors"
            />
          </div>
          <div className="flex gap-3 w-full sm:w-auto">
            <button
              onClick={handleExportCSV}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 border border-border-subtle rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-card transition-colors text-sm cursor-pointer"
            >
              <Icon icon="mdi:export" className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        <AdminTable
          columns={columns}
          data={talents}
          globalFilter={globalFilter}
          onGlobalFilterChange={setGlobalFilter}
          enablePagination={true}
          pageSize={10}
        />
      </div>

      {/* ── Add Modal ── */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Talent"
      >
        <TalentForm onSubmit={handleAdd} submitLabel="Add Talent" />
      </Modal>

      {/* ── Edit Modal ── */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Talent"
      >
        <TalentForm onSubmit={handleEdit} submitLabel="Save Changes" />
      </Modal>

      {/* ── Delete Confirmation ── */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Deletion"
      >
        <div className="flex flex-col items-center gap-6 text-center">
          <div className="w-16 h-16 rounded-full bg-danger-muted flex items-center justify-center">
            <Icon icon="mdi:alert-outline" className="w-8 h-8 text-danger" />
          </div>
          <p className="text-text-secondary text-sm">
            Are you sure you want to remove{" "}
            <strong className="text-text-primary">
              {selectedTalent?.publicName}
            </strong>{" "}
            ({selectedTalent?.realName}) from the roster? This action cannot be
            undone.
          </p>
          <div className="flex gap-4 w-full">
            <button
              onClick={() => setIsDeleteModalOpen(false)}
              className="flex-1 py-3 border border-border-subtle rounded-xl text-text-secondary font-bold text-sm hover:bg-surface-card transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              className="flex-1 py-3 bg-danger text-white rounded-xl font-bold text-sm hover:brightness-110 transition-all cursor-pointer"
            >
              Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ManageTalent;
