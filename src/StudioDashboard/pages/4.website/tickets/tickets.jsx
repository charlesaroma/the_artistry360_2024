/* Studio Tickets */
// Website > Tickets: post a ticket (image, what it is for, types and prices,
// seats), see how many are sold, and open its sales. Door check-in has its own page.
import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarClock, Check, Copy, Pencil, Plus, ScanLine, Trash2, Users } from "lucide-react";

import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Modal from "@/components/ui/Modal";
import PageHeader from "@/components/dashboard/PageHeader";
import { TICKET_MANAGERS, TICKET_SALES_VIEWERS } from "@/StudioDashboard/lib/roles";
import { useAuth } from "@/store/context/AuthContext";
import { ticketEventsResource, useCollection } from "@/store/tanstackStore/queries/admin";
import { cn } from "@/utils/cn";
import { formatUGX } from "@/utils/formatCurrency";
import { priceLabel, ticketUrl, ticketWhen, typeWindow } from "@/utils/tickets";
import TicketForm from "./sections/TicketForm";

const CHIP = {
  Draft: "bg-white/5 text-text-secondary border-white/10",
  "On sale": "bg-success-muted text-success border-success/20",
  Closed: "bg-warning-muted text-warning border-warning/20",
};

const soldTotals = (e) => ({
  sold: e.types.reduce((n, t) => n + (t.sold ?? 0), 0),
  seats: e.types.reduce((n, t) => n + t.seats, 0),
  revenue: e.types.reduce((n, t) => n + (t.sold ?? 0) * t.priceUGX, 0),
});

export default function StudioTickets() {
  const { admin } = useAuth();
  const canManage = TICKET_MANAGERS.includes(admin.role);
  const canSales = TICKET_SALES_VIEWERS.includes(admin.role);
  const tickets = useCollection(ticketEventsResource);
  const [editing, setEditing] = useState(null); // null | "new" | event
  const [deleting, setDeleting] = useState(null);
  const [copied, setCopied] = useState(null);
  const [error, setError] = useState("");

  const copy = async (e) => {
    try {
      await navigator.clipboard.writeText(ticketUrl(e.id));
      setCopied(e.id);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      setError("Could not copy. Select the address from the ticket page instead.");
    }
  };

  const confirmDelete = async () => {
    setError("");
    try {
      await tickets.remove(deleting.id);
    } catch (e) {
      // "Tickets were sold for this. Close it instead."
      setError(e?.message || "That could not be deleted.");
    }
    setDeleting(null);
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader title="Tickets" description="Post tickets for premieres and events. People buy them on the website; you see who bought and check them in at the door.">
        <Button variant="ghost" to="/studio/tickets/check-in"><ScanLine className="h-4 w-4" aria-hidden="true" /> Check-in</Button>
        {canManage && <Button onClick={() => setEditing("new")}><Plus className="h-4 w-4" aria-hidden="true" /> New ticket</Button>}
      </PageHeader>

      {error && <p role="alert" className="rounded-xl border border-danger/30 bg-danger/10 p-3 text-sm font-semibold text-danger">{error}</p>}

      {tickets.items.length === 0 ? (
        <p className="rounded-2xl border border-border-default p-10 text-center text-sm text-text-muted">No tickets yet. {canManage ? "Post the first one." : "A Content Manager posts them."}</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {tickets.items.map((e) => {
            const t = soldTotals(e);
            const when = ticketWhen(e.startsAt);
            return (
              <article key={e.id} className={cn("flex flex-col overflow-hidden rounded-2xl border border-border-default bg-surface-card/60", e.status === "Closed" && "opacity-80")}>
                <img src={e.image} alt="" className="aspect-[16/9] w-full object-cover" loading="lazy" />
                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-bold text-text-primary">{e.title}</h3>
                    <span className={cn("shrink-0 rounded-full border px-2.5 py-1 text-xs font-bold uppercase tracking-widest", CHIP[e.status])}>{e.status}</span>
                  </div>
                  {when && <p className="flex items-center gap-2 text-xs text-text-muted"><CalendarClock className="h-4 w-4 shrink-0" aria-hidden="true" /> {when}</p>}
                  <ul className="flex flex-col gap-1.5 text-sm">
                    {e.types.map((ty) => (
                      <li key={ty.id} className="flex items-baseline gap-2">
                        <span className="min-w-0 flex-1 truncate text-text-secondary" title={ty.name}>{ty.name}</span>
                        <span className="shrink-0 font-mono text-xs text-text-secondary">{priceLabel(ty.priceUGX, formatUGX)}</span>
                        {typeWindow(ty) !== "open" && <span className="shrink-0 rounded-full border border-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-text-muted">{typeWindow(ty) === "upcoming" ? "Opens soon" : "Ended"}</span>}
                        <span className={cn("shrink-0 font-mono text-xs tabular-nums", (ty.sold ?? 0) >= ty.seats ? "font-bold text-danger" : "text-text-muted")}>
                          {ty.sold ?? 0}/{ty.seats}{(ty.sold ?? 0) >= ty.seats ? " sold out" : ""}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto h-1.5 overflow-hidden rounded-full bg-white/10" role="img" aria-label={`${t.sold} of ${t.seats} seats sold`}>
                    <div className="h-full rounded-full bg-brand transition-[width] duration-500" style={{ width: `${t.seats ? Math.min(100, (t.sold / t.seats) * 100) : 0}%` }} />
                  </div>
                  <p className="border-t border-white/5 pt-3 text-sm text-text-secondary">
                    <strong className="text-text-primary">{t.sold}</strong> of {t.seats} sold · <strong className="font-mono text-text-primary">{formatUGX(t.revenue)}</strong>
                  </p>
                  <div className="flex flex-wrap items-center gap-1">
                    {canSales && (
                      <Link to={`/studio/tickets/${e.id}/sales`} className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-xs font-bold uppercase tracking-widest text-brand hover:bg-brand/10">
                        <Users className="h-4 w-4" aria-hidden="true" /> Sales
                      </Link>
                    )}
                    <button type="button" onClick={() => copy(e)} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3 text-xs font-bold uppercase tracking-widest text-text-secondary hover:bg-white/5 hover:text-text-primary" title="Copy the ticket page's address">
                      {copied === e.id ? <><Check className="h-4 w-4 text-success" aria-hidden="true" /> Copied</> : <><Copy className="h-4 w-4" aria-hidden="true" /> Copy link</>}
                    </button>
                    {canManage && (
                      <span className="ml-auto flex gap-1">
                        <button type="button" onClick={() => setEditing(e)} aria-label={`Edit ${e.title}`} className="grid h-11 w-11 cursor-pointer place-items-center rounded-lg text-text-muted hover:bg-white/5 hover:text-text-primary"><Pencil className="h-4 w-4" aria-hidden="true" /></button>
                        <button type="button" onClick={() => setDeleting(e)} aria-label={`Delete ${e.title}`} className="grid h-11 w-11 cursor-pointer place-items-center rounded-lg text-text-muted hover:bg-danger-muted hover:text-danger"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {editing && (
        <Modal isOpen onClose={() => setEditing(null)} title={editing === "new" ? "Post a ticket" : `Edit ${editing.title}`} size="lg">
          <TicketForm
            event={editing === "new" ? null : editing}
            onCancel={() => setEditing(null)}
            onSave={async (data) => {
              await (editing === "new" ? tickets.create(data) : tickets.update(editing.id, data));
              setEditing(null);
            }}
          />
        </Modal>
      )}
      <ConfirmDialog
        isOpen={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={tickets.isRemoving}
        itemName={deleting?.title}
        itemDetail={deleting && soldTotals(deleting).sold ? `${soldTotals(deleting).sold} tickets were sold: close it instead of deleting` : ""}
      />
    </div>
  );
}
