import React, { useState, useMemo } from "react";
import { Icon } from "@iconify/react";
import { talentRoster as initialTalentRoster } from "./talentData";
import AdminTable from "../_shared/2.AdminTable";
import AdminModal from "../_shared/1.AdminModal";
import DeleteConfirmation from "../_shared/3.DeleteConfirmation";
import TalentHeader from "./3.TalentHeader";
import TalentToolbar from "./4.TalentToolbar";
import TalentForm from "./2.TalentForm";

const ManageTalent = () => {
  {
    /* ─── State Management ─── */
  }
  const [globalFilter, setGlobalFilter] = useState("");
  const [talents, setTalents] = useState(initialTalentRoster);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedTalent, setSelectedTalent] = useState(null);
  const [formData, setFormData] = useState({
    id: "",
    publicName: "",
    realName: "",
    status: "Active",
    recentProject: "",
  });

  {
    /* ─── Helper Functions & Handlers ─── */
  }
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
    setIsAddOpen(true);
  };
  const openEdit = (t) => {
    setFormData({ ...t });
    setSelectedTalent(t);
    setIsEditOpen(true);
  };
  const openDelete = (t) => {
    setSelectedTalent(t);
    setIsDeleteOpen(true);
  };

  const handleAdd = (e) => {
    e.preventDefault();
    setTalents((prev) => [
      { ...formData, id: `T${Date.now().toString().slice(-3)}` },
      ...prev,
    ]);
    setIsAddOpen(false);
    resetForm();
  };

  const handleEdit = (e) => {
    e.preventDefault();
    setTalents((prev) =>
      prev.map((t) => (t.id === selectedTalent.id ? { ...formData } : t)),
    );
    setIsEditOpen(false);
    resetForm();
  };

  const handleDelete = () => {
    setTalents((prev) => prev.filter((t) => t.id !== selectedTalent.id));
    setIsDeleteOpen(false);
    setSelectedTalent(null);
  };

  const handleExportCSV = () => {
    const headers = ["ID,Public Alias,Real Name,Status,Recent Project"];
    const rows = talents.map(
      (t) =>
        `${t.id},${t.publicName},${t.realName},${t.status},${t.recentProject}`,
    );
    const blob = new Blob([[...headers, ...rows].join("\n")], {
      type: "text/csv",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "artistry360_talent_roster.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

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
              title="View Profile"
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

  return (
    <div className="w-full flex justify-center py-2 relative z-0 overflow-hidden">
      {/* ─── Background Elements ─── */}
      <div className="absolute inset-0 z-[-1] pointer-events-none">
        <div className="absolute top-0 right-1/4 w-[300px] h-[300px] bg-brand/5 rounded-full blur-[80px]"></div>
      </div>

      {/* ─── Main Content ─── */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <TalentHeader onAdd={openAdd} />
        <TalentToolbar
          globalFilter={globalFilter}
          onFilterChange={setGlobalFilter}
          onExportCSV={handleExportCSV}
        />
        <AdminTable
          columns={columns}
          data={talents}
          globalFilter={globalFilter}
          onGlobalFilterChange={setGlobalFilter}
          enablePagination={true}
          pageSize={10}
        />
      </div>

      {/* ─── Modals ─── */}
      <AdminModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Add New Talent"
      >
        <TalentForm
          formData={formData}
          setFormData={setFormData}
          onSubmit={handleAdd}
          submitLabel="Add Talent"
        />
      </AdminModal>
      <AdminModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Edit Talent"
      >
        <TalentForm
          formData={formData}
          setFormData={setFormData}
          onSubmit={handleEdit}
          submitLabel="Save Changes"
        />
      </AdminModal>
      <DeleteConfirmation
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDelete}
        itemName={selectedTalent?.publicName}
        itemDetail={selectedTalent?.realName}
      />
    </div>
  );
};

export default ManageTalent;
