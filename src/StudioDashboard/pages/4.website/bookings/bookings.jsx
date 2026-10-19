/* Studio Bookings */
import { useCallback, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Modal from "@/components/ui/Modal";
import PageLoader from "@/components/ui/PageLoader";
import PageHeader from "@/StudioDashboard/components/PageHeader";
import { useAuth } from "@/store/context/AuthContext";
import { bookingsResource, talentQueries, useBookingBulk, useBookingNote, useCollection } from "@/store/tanstackStore/queries/admin";
import BookingDetail from "./sections/BookingDetail";
import BookingsTable from "./sections/BookingsTable";
import BookingsToolbar from "./sections/BookingsToolbar";
import BulkBar from "./sections/BulkBar";
import PrintSheet from "./sections/PrintSheet";

/**
 * Website › Bookings: requests guests send from the public shortlist. Staff
 * filter, open one to read, reply and export that guest's requests, or
 * select several to change status, delete, or export just those.
 */
export default function StudioBookings() {
  const bookings = useCollection(bookingsResource);
  const bulk = useBookingBulk();
  const note = useBookingNote();
  const { admin } = useAuth();
  // Status changes and notes record which staff member made them.
  const by = admin?.name;
  // The full roster (staff only): surnames, contacts and availability.
  const { data: roster = [] } = useQuery(talentQueries.list());
  const names = useMemo(() => new Map(roster.map((t) => [t.talentId, t.firstName])), [roster]);

  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(() => new Set());
  const [openId, setOpenId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [printRows, setPrintRows] = useState(null);

  // Counts per status for the tabs, over every request regardless of search.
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
        (!q || [b.reference, b.name, b.email, b.phone, b.organisation, ...b.talentIds].some((v) => v?.toLowerCase().includes(q))),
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
  // Select all toggles the requests currently shown: if they are all ticked, clear; otherwise tick them.
  const toggleAll = () => setSelected((s) => (rows.every((r) => s.has(r.id)) ? new Set() : new Set(rows.map((r) => r.id))));
  const clear = () => setSelected(new Set());

  const setBulkStatus = async (value) => {
    await bulk.setStatus({ ids: chosen.map((b) => b.id), status: value, by });
    clear();
  };
  const removeChosen = async () => {
    await bulk.remove(chosen.map((b) => b.id));
    setConfirmDelete(false);
    clear();
  };
  const endPrint = useCallback(() => setPrintRows(null), []);
  // A guest's export: every request from the same email or phone, nobody else's.
  const exportGuest = (guest) => {
    const same = (b) => (guest.email && b.email?.toLowerCase() === guest.email.toLowerCase()) || (guest.phone && b.phone?.replace(/\D/g, "") === guest.phone.replace(/\D/g, ""));
    setPrintRows({ title: `Booking requests from ${guest.name}`, rows: bookings.items.filter(same) });
  };

  if (bookings.isLoading) return <PageLoader className="min-h-[60vh]" />;

  return (
    <div className="mx-auto w-full max-w-7xl">
      <PageHeader title="Bookings" description="Requests from guests who shortlisted talent on the website. Open one to reply, record each talent's outcome and export that guest's requests." />

      {/* Filters, then the bulk bar while anything is selected, then the table. */}
      <BookingsToolbar status={status} onStatus={setStatus} counts={counts} search={search} onSearch={setSearch} />
      <BulkBar
        count={chosen.length}
        busy={bulk.busy}
        onStatus={setBulkStatus}
        onExport={() => setPrintRows({ title: "Booking requests", rows: chosen })}
        onDelete={() => setConfirmDelete(true)}
        onClear={clear}
      />
      <BookingsTable rows={rows} resetKey={`${status}|${search}`} selected={selected} onToggle={toggle} onToggleAll={toggleAll} onOpen={(b) => setOpenId(b.id)} />

      {/* Detail: reply, record outcomes, add notes, export this guest. */}
      <Modal isOpen={Boolean(open)} onClose={() => setOpenId(null)} title={open ? `Booking request ${open.reference}` : "Booking request"} size="lg">
        {open && (
          <BookingDetail
            booking={open}
            roster={roster}
            names={names}
            busy={bookings.isSaving}
            noteBusy={note.busy}
            onUpdate={(patch) => bookings.update(open.id, { ...patch, by })}
            onNote={(text) => note.add({ id: open.id, text, by })}
            onExport={() => exportGuest(open)}
          />
        )}
      </Modal>
      <ConfirmDialog
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={removeChosen}
        loading={bulk.busy}
        itemName={`${chosen.length} booking ${chosen.length === 1 ? "request" : "requests"}`}
      />
      {/* Print Sheet: mounted only for an export; it opens the print dialog, then onDone clears it. */}
      {printRows && <PrintSheet title={printRows.title} rows={printRows.rows} names={names} onDone={endPrint} />}
    </div>
  );
}
