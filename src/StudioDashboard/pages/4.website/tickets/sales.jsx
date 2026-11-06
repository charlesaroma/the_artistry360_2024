/* Studio Ticket Sales */
// Who bought a ticket: search, totals and a CSV for the door or the books.
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Download } from "lucide-react";

import DataTable from "@/components/dashboard/DataTable";
import PageHeader from "@/components/dashboard/PageHeader";
import Button from "@/components/ui/Button";
import PageLoader from "@/components/ui/PageLoader";
import { TICKET_SALES_VIEWERS } from "@/StudioDashboard/lib/roles";
import { useAuth } from "@/store/context/AuthContext";
import { ticketEventsResource, ticketSalesQuery, useCollection } from "@/store/tanstackStore/queries/admin";
import { downloadCsv } from "@/utils/csv";
import { formatDateTime } from "@/utils/format";
import { formatUGX } from "@/utils/formatCurrency";
import { SALE_STATUS, saleColumns } from "./sections/saleColumns";

function Tile({ label, value }) {
  return (
    <div className="rounded-2xl border border-border-default bg-surface-card/60 p-5">
      <p className="text-xs font-bold uppercase tracking-widest text-text-muted">{label}</p>
      <p className="mt-3 text-2xl font-bold tabular-nums text-text-primary">{value}</p>
    </div>
  );
}

export default function StudioTicketSales() {
  const { id } = useParams();
  const { admin } = useAuth();
  const events = useCollection(ticketEventsResource);
  const { data: sales = [], isLoading } = useQuery({ ...ticketSalesQuery(id), enabled: TICKET_SALES_VIEWERS.includes(admin.role) });
  const event = events.items.find((e) => e.id === id);

  if (!TICKET_SALES_VIEWERS.includes(admin.role)) {
    return <p className="mx-auto max-w-xl rounded-2xl border border-border-default bg-surface-card/60 p-6 text-sm text-text-secondary">Ticket sales are for Content Managers, Finance and Super Admins.</p>;
  }
  if (isLoading) return <PageLoader className="min-h-[60vh]" />;

  const live = sales.filter((s) => s.status !== "void");
  const revenue = live.reduce((n, s) => n + s.amountUGX, 0);
  const seats = event?.types.reduce((n, t) => n + t.seats, 0) ?? 0;
  const checkedIn = live.filter((s) => s.status === "used").length;

  const exportCsv = () =>
    downloadCsv(
      `tickets-${(event?.title ?? id).toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Ticket", "Type", "Buyer", "Email", "Phone", "Paid (UGX)", "Bought", "Status", "Checked in at", "Order"],
      sales.map((s) => [s.code, s.typeName, s.buyerName, s.email, s.phone, s.amountUGX, formatDateTime(s.paidAt), SALE_STATUS[s.status]?.label ?? s.status, s.usedAt ? formatDateTime(s.usedAt) : "", s.orderRef]),
    );

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <Link to="/studio/tickets" className="inline-flex min-h-11 w-fit items-center gap-2 text-xs font-bold uppercase tracking-widest text-text-secondary hover:text-brand">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All tickets
      </Link>
      <PageHeader title={event ? `${event.title}: sales` : "Ticket sales"} description="Everyone who bought a ticket. Void tickets (from a reversed payment) are kept here but do not count.">
        <Button variant="ghost" onClick={exportCsv} disabled={sales.length === 0}><Download className="h-4 w-4" aria-hidden="true" /> Export CSV</Button>
        <Button to="/studio/tickets/check-in">Check-in</Button>
      </PageHeader>

      <div className="-mt-2 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Tile label="Tickets sold" value={seats ? `${live.length} / ${seats}` : live.length} />
        <Tile label="Seats left" value={seats ? Math.max(0, seats - live.length) : "—"} />
        <Tile label="Checked in" value={`${checkedIn} / ${live.length}`} />
        <Tile label="Revenue" value={formatUGX(revenue)} />
      </div>

      <DataTable
        columns={saleColumns}
        data={sales}
        noun="tickets"
        emptyText="No tickets sold yet."
        search={{ placeholder: "Search by name, email, phone or ticket code", text: (s) => [s.code, s.buyerName, s.email, s.phone, s.typeName] }}
      />
    </div>
  );
}
