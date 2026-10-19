/* Studio Talent */
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Download, UserPlus } from "lucide-react";

import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Modal from "@/components/ui/Modal";
import PageLoader from "@/components/ui/PageLoader";
import PageHeader from "@/StudioDashboard/components/PageHeader";
import { talentResource, useCollection } from "@/store/tanstackStore/queries/admin";
import { downloadCsv } from "@/utils/csv";
import { availabilityOf } from "@/utils/talent";
import MonologuesPanel from "./sections/MonologuesPanel";
import TalentFilters from "./sections/TalentFilters";
import TalentForm from "./sections/TalentForm";
import TalentTable from "./sections/TalentTable";

const NO_FILTERS = { q: "", role: "", availability: "", visibility: "" };

/**
 * Website › Talent: the one talent list. What's switched on here is the
 * public roster at /profile; surnames and contacts stay in the Studio.
 */
export default function StudioTalent() {
  const talent = useCollection(talentResource);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [picked, setEditing] = useState(null); // null closed · "new" · a talent
  // ?open=T-001 (from a booking request) opens that talent's form.
  const [params, setParams] = useSearchParams();
  const linked = params.get("open");
  const editing = picked ?? (linked ? talent.items.find((t) => t.talentId === linked) ?? null : null);
  const [deleting, setDeleting] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");

  // Discipline, availability and visibility first, then a text search over names, ID, base, roles and skills.
  const rows = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    return talent.items.filter((t) => {
      const roles = [t.primaryRole, ...t.otherRoles];
      if (filters.role && !roles.includes(filters.role)) return false;
      if (filters.availability && t.availability !== filters.availability) return false;
      if (filters.visibility && t.published !== (filters.visibility === "published")) return false;
      return !q || [t.firstName, t.lastName, t.talentId, t.base, ...roles, ...t.skills].some((v) => v?.toLowerCase().includes(q));
    });
  }, [talent.items, filters]);

  // Closing also drops ?open= so a refresh doesn't reopen the form.
  const close = () => {
    setEditing(null);
    if (linked) setParams((p) => { p.delete("open"); return p; }, { replace: true });
    setError("");
  };
  const save = async (values) => {
    setError("");
    try {
      if (editing === "new") await talent.create(values);
      else await talent.update(editing.id, values);
      close();
    } catch (err) {
      setError(err.message || "That didn't save. Try again.");
    }
  };
  const togglePublished = async (t) => {
    setBusyId(t.id);
    try {
      await talent.update(t.id, { published: !t.published });
    } finally {
      setBusyId(null);
    }
  };
  const remove = async () => {
    await talent.remove(deleting.id);
    setDeleting(null);
  };

  const exportCsv = () =>
    downloadCsv(
      "artistry360_talent.csv",
      ["Talent ID", "First name", "Surname", "Main discipline", "Other disciplines", "Experience", "Based in", "Languages", "Availability", "On website", "Phone", "Email"],
      rows.map((t) => [t.talentId, t.firstName, t.lastName, t.primaryRole, t.otherRoles.join("; "), t.experience, t.base, t.languages.join("; "), availabilityOf(t.availability).label, t.published ? "Yes" : "No", t.phone, t.email]),
    );

  if (talent.isLoading) return <PageLoader className="min-h-[60vh]" />;

  return (
    <div className="mx-auto w-full max-w-7xl">
      <PageHeader title="Talent" description="Actors, models, crew and creatives the agency represents. Switch a talent on to show them on the website roster; surnames and contacts never appear there.">
        <Button variant="ghost" onClick={exportCsv} disabled={!rows.length}><Download className="h-4 w-4" aria-hidden="true" /> Export CSV</Button>
        <Button onClick={() => setEditing("new")}><UserPlus className="h-4 w-4" aria-hidden="true" /> Add talent</Button>
      </PageHeader>

      {/* Filters, the roster, then the showcase clips. */}
      <TalentFilters filters={filters} onChange={setFilters} shown={rows.length} total={talent.items.length} />
      <TalentTable rows={rows} resetKey={JSON.stringify(filters)} onEdit={setEditing} onDelete={setDeleting} onTogglePublished={togglePublished} busyId={busyId} />
      <MonologuesPanel />

      <Modal isOpen={Boolean(editing)} onClose={close} title={editing === "new" ? "Add talent" : `Edit ${editing?.talentId ?? ""}`} size="lg" dismissable={!talent.isSaving}>
        {/* Keyed so switching talent starts a fresh form. */}
        {editing && <TalentForm key={editing === "new" ? "new" : editing.id} talent={editing === "new" ? null : editing} onSubmit={save} saving={talent.isSaving} serverError={error} />}
      </Modal>
      <ConfirmDialog
        isOpen={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={remove}
        loading={talent.isRemoving}
        itemName={deleting && `${deleting.talentId} · ${deleting.firstName} ${deleting.lastName}`.trim()}
        itemDetail="Their public page goes offline; past booking requests keep the ID"
      />
    </div>
  );
}
