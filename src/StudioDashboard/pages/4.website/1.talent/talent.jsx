import { useState, useMemo } from "react";
import * as talentApi from "@/store/tanstackStore/services/talent/talentApi";
import { useCollection } from "@/StudioDashboard/lib/useCollection";
import { downloadCsv } from "@/utils/csv";
import StudioTable from "@/StudioDashboard/components/StudioTable";
import Modal from "@/components/ui/Modal";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import TalentHeader from "@/StudioDashboard/pages/4.website/1.talent/sections/TalentHeader";
import TalentToolbar from "@/StudioDashboard/pages/4.website/1.talent/sections/TalentToolbar";
import TalentForm from "@/StudioDashboard/pages/4.website/1.talent/sections/TalentForm";
import Icon from "@/components/ui/Icon";
import { EyeOff, Link, Pencil, Trash2 } from "lucide-react";

const StudioTalent = () => {
  {/* State */}
  const [globalFilter, setGlobalFilter] = useState("");
  const talent = useCollection("talent", {
    list: talentApi.listTalent,
    create: talentApi.createTalent,
    update: talentApi.updateTalent,
    remove: talentApi.deleteTalent,
  });
  const talents = talent.items;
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

  const handleAdd = async (e) => {
    e.preventDefault();
    await talent.create({ ...formData, id: undefined });
    setIsAddOpen(false);
    resetForm();
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    await talent.update(selectedTalent.id, formData);
    setIsEditOpen(false);
    resetForm();
  };

  const handleDelete = async () => {
    await talent.remove(selectedTalent.id);
    setIsDeleteOpen(false);
    setSelectedTalent(null);
  };

  const handleExportCSV = () =>
    downloadCsv(
      "artistry360_talent_roster.csv",
      ["ID", "Public Alias", "Real Name", "Status", "Recent Project"],
      talents.map((t) => [t.id, t.publicName, t.realName, t.status, t.recentProject]),
    );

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
            <Icon icon={EyeOff} className="w-4 h-4" />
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
              <Icon icon={Pencil} className="w-5 h-5" />
            </button>
            <button
              onClick={() =>
                window.open(`/profile/${row.original.id}`, "_blank")
              }
              className="p-2 text-text-muted hover:text-brand hover:bg-brand/10 rounded-lg transition-colors cursor-pointer"
              title="View Profile"
            >
              <Icon icon={Link} className="w-5 h-5" />
            </button>
            <button
              onClick={() => openDelete(row.original)}
              className="p-2 text-text-muted hover:text-danger hover:bg-danger-muted rounded-lg transition-colors cursor-pointer"
              title="Remove"
            >
              <Icon icon={Trash2} className="w-5 h-5" />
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
        <StudioTable
          columns={columns}
          data={talents}
          globalFilter={globalFilter}
          onGlobalFilterChange={setGlobalFilter}
          enablePagination={true}
          pageSize={10}
        />
      </div>

      {/* ─── Modals ─── */}
      <Modal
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
      </Modal>
      <Modal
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
      </Modal>
      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDelete}
        loading={talent.isRemoving}
        itemName={selectedTalent?.publicName}
        itemDetail={selectedTalent?.realName}
      />
    </div>
  );
};

export default StudioTalent;
