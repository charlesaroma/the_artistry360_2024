/* Studio Bookings */
import { useCallback, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { FileDown } from "lucide-react";

import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Modal from "@/components/ui/Modal";
import PageLoader from "@/components/ui/PageLoader";
import PageHeader from "@/StudioDashboard/components/PageHeader";
import { bookingsResource, publicTalentQueries, useBookingBulk, useCollection } from "@/store/tanstackStore/queries/admin";
import BookingDetail from "./sections/BookingDetail";
import BookingsTable from "./sections/BookingsTable";
import BookingsToolbar from "./sections/BookingsToolbar";
import BulkBar from "./sections/BulkBar";
import PrintSheet from "./sections/PrintSheet";

/**
 * Website › Bookings: requests guests send from the public shortlist. Staff
 * filter, open one to read and reply, or select many to change status,
 * delete, or export as a PDF (print sheet).
 */
export default function StudioBookings() {
  const bookings = useCollection(bookingsResource);
  const bulk = useBookingBulk();
  const { data: talent = [] } = useQuery(publicTalentQueries.list());
  const names = useMemo(() => new Map(talent.map((t) => [t.talentId, t.firstName])), [talent]);

  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(() => new Set());
  const [openId, setOpenId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [printRows, setPrintRows] = useState(null);

  const counts = useMemo(() => {
    const c = { all: bookings.items.length };
    for (const b of bookings.items) c[b.status] = (c[b.status] ?? 0) + 1;
    return c;
  }, [bookings.items]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.items.filter(
      (b) =>
        (status === "all" || b.status === status) &&
        (!q || [b.name, b.email, b.phone, b.organisation, ...b.talentIds].some((v) => v?.toLowerCase().includes(q))),
    );
  }, [bookings.items, status, search]);

  // Selection only ever covers requests still in the list.
  const chosen = bookings.items.filter((b) => selected.has(b.id));
  const open = bookings.items.find((b) => b.id === openId);

  const toggle = (id) =>
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const toggleAll = () => setSelected((s) => (rows.every((r) => s.has(r.id)) ? new Set() : new Set(rows.map((r) => r.id))));
  const clear = () => setSelected(new Set());

  const setBulkStatus = async (value) => {
    await bulk.setStatus({ ids: chosen.map((b) => b.id), status: value });
    clear();
  };
  const removeChosen = async () => {
    await bulk.remove(chosen.map((b) => b.id));
    setConfirmDelete(false);
    clear();
  };
  const endPrint = useCallback(() => setPrintRows(null), []);

  if (bookings.isLoading) return <PageLoader className="min-h-[60vh]" />;

  return (
    <div className="mx-auto w-full max-w-7xl">
      <PageHeader eyebrow="Website" title="Bookings" description="Requests from guests who shortlisted talent on the website. Reply by email or phone, then update the status.">
        <button type="button" onClick={() => setPrintRows(rows)} disabled={!rows.length} className="btn btn-ghost">
          <FileDown className="h-4 w-4" aria-hidden="true" /> Export shown ({rows.length})
        </button>
      </PageHeader>

      <BookingsToolbar status={status} onStatus={setStatus} counts={counts} search={search} onSearch={setSearch} />
      <BulkBar
        count={chosen.length}
        busy={bulk.busy}
        onStatus={setBulkStatus}
        onExport={() => setPrintRows(chosen)}
        onDelete={() => setConfirmDelete(true)}
        onClear={clear}
      />
      <BookingsTable rows={rows} selected={selected} onToggle={toggle} onToggleAll={toggleAll} onOpen={(b) => setOpenId(b.id)} />

      <Modal isOpen={Boolean(open)} onClose={() => setOpenId(null)} title="Booking request" size="lg">
        {open && (
          <BookingDetail booking={open} talent={talent} busy={bookings.isSaving} onStatus={(value) => bookings.update(open.id, { status: value })} />
        )}
      </Modal>
      <ConfirmDialog
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={removeChosen}
        loading={bulk.busy}
        itemName={`${chosen.length} booking ${chosen.length === 1 ? "request" : "requests"}`}
      />
      {printRows && <PrintSheet rows={printRows} names={names} onDone={endPrint} />}
    </div>
  );
}
