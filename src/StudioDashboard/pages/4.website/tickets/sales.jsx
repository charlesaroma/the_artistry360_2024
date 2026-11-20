/* Studio Ticket Sales */
// Who bought a ticket: search, totals and a CSV for the door or the books.
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Download, Gift } from "lucide-react";

import DataTable from "@/components/dashboard/DataTable";
import PageHeader from "@/components/dashboard/PageHeader";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Modal from "@/components/ui/Modal";
import PageLoader from "@/components/ui/PageLoader";
import { TICKET_MANAGERS, TICKET_SALES_VIEWERS } from "@/StudioDashboard/lib/roles";
import { useAuth } from "@/store/context/AuthContext";
import { ticketEventsResource, ticketSalesQuery, useCollection, useIssueTickets, useVoidTicket } from "@/store/tanstackStore/queries/admin";
import { downloadCsv } from "@/utils/csv";
import { formatDateTime } from "@/utils/format";
import { formatUGX } from "@/utils/formatCurrency";
import { isUnlimited } from "@/utils/tickets";
import { codeLabelOf } from "./sections/codesModel";
import IssueForm from "./sections/IssueForm";
import ResendDialog from "./sections/ResendDialog";
import { makeSaleColumns, SALE_STATUS } from "./sections/saleColumns";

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
  const canManage = TICKET_MANAGERS.includes(admin.role);
  const issue = useIssueTickets(id);
  const voidIt = useVoidTicket();
  const [issuing, setIssuing] = useState(false);
  const [issued, setIssued] = useState(null); // the tickets just given out
  const [voiding, setVoiding] = useState(null);
  const [resending, setResending] = useState(null); // the code whose order is being emailed again
  const [error, setError] = useState("");
  // Tickets with code-only options show who each code was given to (the school or group), by the code a sale used.
  const restricted = (event?.types ?? []).some((t) => t.restricted);
  const givenTo = restricted ? (s) => codeLabelOf(event, s.accessCode) || (s.accessCode ? String(s.accessCode).toUpperCase() : "") : undefined;
  const columns = makeSaleColumns({ ...(canManage ? { onVoid: setVoiding, onResend: (sale) => setResending(sale.code) } : {}), givenTo });

  if (!TICKET_SALES_VIEWERS.includes(admin.role)) {
    return <p className="mx-auto max-w-xl rounded-2xl border border-border-default bg-surface-card/60 p-6 text-sm text-text-secondary">Ticket sales are for Content Managers, Finance and Super Admins.</p>;
  }
  if (isLoading) return <PageLoader className="min-h-[60vh]" />;

  const live = sales.filter((s) => s.status !== "void");
  const revenue = live.reduce((n, s) => n + s.amountUGX, 0);
  // The total on offer; 0 (shown as "—") when there is no event, and no total when any type has no limit.
  const noLimit = event?.types.some((t) => isUnlimited(t.seats)) ?? false;
  const seats = noLimit ? 0 : event?.types.reduce((n, t) => n + t.seats, 0) ?? 0;
  const checkedIn = live.filter((s) => s.status === "used").length;

  const gifted = live.filter((s) => s.source === "complimentary").length;
  // Per type: sold of seats, so the busy ones stand out.
  const perType = (event?.types ?? []).map((t) => ({ ...t, n: live.filter((s) => s.typeId === t.id).length }));

  const confirmVoid = async () => {
    setError("");
    try {
      await voidIt.mutateAsync(voiding.code);
    } catch (e) {
      setError(e?.message || "That could not be voided.");
    }
    setVoiding(null);
  };

  const questions = event?.questions ?? [];
  const exportCsv = () =>
    downloadCsv(
      `tickets-${(event?.title ?? id).toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Ticket", "Type", ...(givenTo ? ["Given to"] : []), "Buyer", "Email", "Phone", "Paid (UGX)", "Bought", "Status", "Checked in at", "Order", "Source", "Note", ...questions.map((q) => q.label)],
      sales.map((s) => [s.code, s.typeName, ...(givenTo ? [givenTo(s)] : []), s.buyerName, s.email, s.phone, s.amountUGX, formatDateTime(s.paidAt), SALE_STATUS[s.status]?.label ?? s.status, s.usedAt ? formatDateTime(s.usedAt) : "", s.orderRef, s.source === "complimentary" ? "Complimentary" : "Purchase", s.note ?? "", ...questions.map((q) => s.answers?.[q.id] ?? "")]),
    );

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <Link to="/studio/tickets" className="inline-flex min-h-11 w-fit items-center gap-2 text-xs font-bold uppercase tracking-widest text-text-secondary hover:text-brand">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All tickets
      </Link>
      <PageHeader title={event ? `${event.title}: sales` : "Ticket sales"} description="Everyone who bought a ticket. Void tickets (from a reversed payment) are kept here but do not count.">
        <Button variant="ghost" onClick={exportCsv} disabled={sales.length === 0}><Download className="h-4 w-4" aria-hidden="true" /> Export CSV</Button>
        {canManage && event && <Button variant="ghost" onClick={() => setIssuing(true)}><Gift className="h-4 w-4" aria-hidden="true" /> Issue free tickets</Button>}
        <Button to="/studio/tickets/check-in">Check-in</Button>
      </PageHeader>

      <div className="-mt-2 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Tile label="Tickets sold" value={seats ? `${live.length} / ${seats}` : live.length} />
        <Tile label="Tickets left" value={noLimit ? "No limit" : seats ? Math.max(0, seats - live.length) : "—"} />
        <Tile label="Checked in" value={`${checkedIn} / ${live.length}`} />
        <Tile label="Revenue" value={formatUGX(revenue)} />
      </div>

      {perType.length > 1 && (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label="Sales by ticket type">
          {perType.map((t) => (
            <li key={t.id} className="rounded-2xl border border-border-default bg-surface-card/60 p-4">
              <p className="flex items-baseline justify-between gap-2 text-sm"><span className="truncate font-semibold text-text-primary">{t.name}</span><span className="shrink-0 font-mono text-xs text-text-secondary">{isUnlimited(t.seats) ? `${t.n} sold` : `${t.n} / ${t.seats}`}</span></p>
              {!isUnlimited(t.seats) && <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-brand" style={{ width: `${Math.min(100, (t.n / t.seats) * 100)}%` }} /></div>}
            </li>
          ))}
        </ul>
      )}
      {gifted > 0 && <p className="text-xs text-text-muted">{gifted} complimentary ticket{gifted === 1 ? "" : "s"} are included in the count; they add nothing to revenue.</p>}
      {error && <p role="alert" className="rounded-xl border border-danger/30 bg-danger/10 p-3 text-sm font-semibold text-danger">{error}</p>}

      <DataTable
        columns={columns}
        data={sales}
        noun="tickets"
        emptyText="No tickets sold yet."
        search={{ placeholder: "Search by name, email, ticket code, or \"email failed\"", text: (s) => [s.code, s.buyerName, s.email, s.phone, s.typeName, s.emailStatus === "failed" ? "email failed" : ""] }}
      />
    
      {issuing && event && (
        <Modal isOpen onClose={() => setIssuing(false)} title="Issue free tickets" size="md">
          <IssueForm
            event={event}
            onCancel={() => setIssuing(false)}
            onIssue={async (v) => {
              const made = await issue.mutateAsync(v);
              setIssuing(false);
              setIssued(made);
            }}
          />
        </Modal>
      )}
      {issued && (
        <Modal isOpen onClose={() => setIssued(null)} title="Tickets issued" size="sm">
          <p className="mb-4 text-sm text-text-secondary">{issued[0]?.email ? `The codes were emailed to ${issued[0].email}. ` : "No email was given: pass these codes on yourself. "}Each code works once at the door.</p>
          <ul className="mb-6 flex flex-col gap-2">
            {issued.map((t) => <li key={t.code} className="rounded-xl bg-white/5 px-4 py-3 text-center font-mono text-lg font-bold tracking-wider text-text-primary">{t.code}</li>)}
          </ul>
          <Button onClick={() => setIssued(null)} className="w-full">Done</Button>
        </Modal>
      )}
      {resending && sales.some((s) => s.code === resending) && (
        <ResendDialog sale={sales.find((s) => s.code === resending)} onClose={() => setResending(null)} />
      )}
      <ConfirmDialog
        isOpen={Boolean(voiding)}
        onClose={() => setVoiding(null)}
        onConfirm={confirmVoid}
        loading={voidIt.isPending}
        title="Void this ticket?"
        confirmLabel="Void ticket"
        itemName={voiding?.code}
        itemDetail="It will fail check-in and the ticket is given back. This cannot be undone."
      />
    </div>
  );
}
