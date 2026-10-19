/* Live Classes Panel */
import { useMemo, useState } from "react";
import { CalendarPlus, KeyRound, Pencil, Trash2 } from "lucide-react";

import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import StudioTable from "@/StudioDashboard/components/StudioTable";
import { useCollection, liveClassesResource } from "@/store/tanstackStore/queries/admin";
import { formatDateTime } from "@/utils/format";
import { formatUGX } from "@/utils/formatCurrency";
import { ACCESS_TIERS, labelOf } from "@/utils/streaming";
import IngestDetails from "./IngestDetails";
import LiveClassForm from "./LiveClassForm";

const action = "grid h-9 w-9 cursor-pointer place-items-center rounded-lg text-text-muted transition-colors";

// Scheduled live classes: schedule, edit, cancel, and the OBS details for each.
export default function LivePanel() {
  const classes = useCollection(liveClassesResource);
  const [form, setForm] = useState(null); // null | "new" | liveClass
  const [ingestFor, setIngestFor] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const columns = useMemo(
    () => [
      {
        accessorKey: "title",
        header: "Class",
        cell: ({ row }) => (
          <div className="min-w-48">
            <p className="text-sm font-bold text-text-primary">{row.original.title}</p>
            <p className="text-xs text-text-muted">{row.original.instructor}</p>
          </div>
        ),
      },
      { accessorKey: "startsAt", header: "Starts", cell: ({ getValue }) => <span className="whitespace-nowrap text-sm text-text-secondary">{formatDateTime(getValue())}</span> },
      { accessorKey: "durationMinutes", header: "Length", meta: { cellClass: "text-sm text-text-secondary" }, cell: ({ getValue }) => `${getValue()} min` },
      {
        accessorKey: "tier",
        header: "Access",
        cell: ({ row }) => (
          <span className="text-sm text-text-secondary">
            {row.original.tier === "ppv" ? formatUGX(row.original.priceUGX) : labelOf(ACCESS_TIERS, row.original.tier).replace(" (ad-supported)", "")}
          </span>
        ),
      },
      {
        id: "actions",
        header: "Actions",
        enableSorting: false,
        meta: { headerClass: "text-right text-text-muted", cellClass: "text-right" },
        cell: ({ row }) => (
          <div className="flex justify-end gap-1">
            <button type="button" onClick={() => setIngestFor(row.original)} className={`${action} hover:bg-brand/10 hover:text-brand`} aria-label="Streaming setup" title="Streaming setup">
              <KeyRound className="h-4 w-4" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => setForm(row.original)} className={`${action} hover:bg-surface-card hover:text-text-primary`} aria-label={`Edit ${row.original.title}`} title="Edit">
              <Pencil className="h-4 w-4" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => setDeleting(row.original)} className={`${action} hover:bg-danger-muted hover:text-danger`} aria-label={`Cancel ${row.original.title}`} title="Cancel class">
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ),
      },
    ],
    [],
  );

  // Create or update, depending on what the form opened with.
  const save = (data) => (form === "new" ? classes.create(data) : classes.update(form.id, data));

  return (
    <>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-text-muted">{classes.items.length} scheduled</p>
        <Button onClick={() => setForm("new")} className="shrink-0">
          <CalendarPlus className="h-4 w-4" aria-hidden="true" /> Schedule class
        </Button>
      </div>
      <StudioTable columns={columns} data={classes.items} noun="classes" search={{ placeholder: "Search classes", text: (c) => [c.title, c.instructor, c.tier] }} emptyText="No classes scheduled. Schedule one to put it on the timetable." />

      {/* Dialogs: the class form, the streaming setup, and the cancel confirm. */}
      {form && <LiveClassForm initial={form === "new" ? null : form} onClose={() => setForm(null)} onSave={save} />}
      {ingestFor && <IngestDetails liveClass={ingestFor} onClose={() => setIngestFor(null)} />}
      <ConfirmDialog
        isOpen={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={async () => { await classes.remove(deleting.id); setDeleting(null); }}
        loading={classes.isRemoving}
        title="Cancel Class"
        confirmLabel="Cancel class"
        itemName={deleting?.title}
        itemDetail="Members who were reminded will not be notified automatically yet"
      />
    </>
  );
}
