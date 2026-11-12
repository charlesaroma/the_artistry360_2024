/* Studio Tickets */
// Website > Tickets: post a ticket (image, what it is for, types and prices,
// seats), see how many are sold, and open its sales. Door check-in has its own page.
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CalendarClock, Check, Copy, Eye, EyeOff, Lock, MapPin, Pencil, Plus, ScanLine, Ticket, Trash2, Users } from "lucide-react";

import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import PageHeader from "@/components/dashboard/PageHeader";
import Modal from "@/components/ui/Modal";
import PosterImage from "@/components/ui/PosterImage";
import { TICKET_MANAGERS, TICKET_SALES_VIEWERS } from "@/StudioDashboard/lib/roles";
import { useAuth } from "@/store/context/AuthContext";
import { eventTicketCodes, eventTicketLink, newsResource, ticketEventsResource, useCollection } from "@/store/tanstackStore/queries/admin";
import { cn } from "@/utils/cn";
import { formatUGX } from "@/utils/formatCurrency";
import { isUnlimited, priceLabel, ticketUrl, ticketWhenRange, typeWindow } from "@/utils/tickets";
import TicketForm from "./sections/TicketForm";

const CHIP = {
  Draft: "bg-white/5 text-text-secondary border-white/10",
  "On sale": "bg-success-muted text-success border-success/20",
  Closed: "bg-warning-muted text-warning border-warning/20",
};

// `seats` is the total on offer, or null when any type has no limit (there is no total then).
const dayOf = (iso) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** A News & Events draft made from a ticket: same title and day, the poster, the venue and the description. */
const eventPostFrom = (t, ticketEventId) => {
  const date = dayOf(t.startsAt) || new Date().toISOString().split("T")[0];
  const endDate = t.endsAt ? dayOf(t.endsAt) : "";
  const text = String(t.description ?? "").trim() || t.title;
  return {
    title: t.title,
    excerpt: text.length > 180 ? `${text.slice(0, 177).trimEnd()}...` : text,
    content: text,
    location: t.venue ?? "",
    category: "Event",
    date,
    ...(endDate && endDate > date ? { endDate } : {}),
    image: t.image ?? "",
    status: "Draft",
    ...(ticketEventId ? { ticketEventId } : {}),
  };
};

const soldTotals = (e) => ({
  sold: e.types.reduce((n, t) => n + (t.sold ?? 0), 0),
  seats: e.types.some((t) => isUnlimited(t.seats)) ? null : e.types.reduce((n, t) => n + t.seats, 0),
  revenue: e.types.reduce((n, t) => n + (t.sold ?? 0) * t.priceUGX, 0),
});

function Stat({ label, value, mono }) {
  return (
    <div className="flex flex-col gap-1 px-4 first:pl-0">
      <dt className="text-xs font-bold uppercase tracking-widest text-text-muted">{label}</dt>
      <dd className={cn("text-xl font-bold tabular-nums text-text-primary", mono && "font-mono text-lg",)}>{value}</dd>
    </div>
  );
}

export default function StudioTickets() {
  const { admin } = useAuth();
  const canManage = TICKET_MANAGERS.includes(admin.role);
  const canSales = TICKET_SALES_VIEWERS.includes(admin.role);
  const tickets = useCollection(ticketEventsResource);
  const news = useCollection(newsResource);
  const all = tickets.items.reduce((n, e) => { const t = soldTotals(e); return { sold: n.sold + t.sold, seats: n.seats === null || t.seats === null ? null : n.seats + t.seats, revenue: n.revenue + t.revenue }; }, { sold: 0, seats: 0, revenue: 0 });
  const [editing, setEditing] = useState(null); // null | "new" | event
  const [deleting, setDeleting] = useState(null);
  const [visibility, setVisibility] = useState(null); // a ticket waiting for "are you sure" before it is shown or hidden
  const [copied, setCopied] = useState(null);
  const [error, setError] = useState("");

  // ?edit=<id> (the preview's Edit button) opens that ticket's form once.
  const [params, setParams] = useSearchParams();
  const editId = params.get("edit");
  const [linkedEdit, setLinkedEdit] = useState(null);
  if (editId && editId !== linkedEdit && tickets.items.length) {
    setLinkedEdit(editId);
    const linked = tickets.items.find((t) => t.id === editId);
    if (linked && canManage) setEditing(linked);
  }
  const closeEditor = () => {
    setEditing(null);
    if (editId) setParams((p) => { p.delete("edit"); return p; }, { replace: true });
  };

  const copy = async (e) => {
    try {
      await navigator.clipboard.writeText(ticketUrl(e.id));
      setCopied(e.id);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      setError("Could not copy. Select the address from the ticket page instead.");
    }
  };

  // Keep the news link in step with the ticket form's "News event" choice (one ticket per article).
  const syncArticle = async (ticketId, articleId) => {
    if (!eventTicketLink || articleId === undefined) return;
    const current = news.items.find((a) => a.ticketEventId === ticketId);
    if (current?.id === (articleId || undefined)) return;
    if (current) await news.update(current.id, { ticketEventId: null });
    if (articleId) {
      // The article's old ticket, if any, is replaced by this one.
      await news.update(articleId, { ticketEventId: ticketId });
    }
  };

  // Show on / hide from the website. It is the ticket's status underneath: Draft is hidden (only the Studio sees
  // it), On sale is shown and open. A ticket with sales asks first, because hiding takes its page down for buyers
  // and showing puts it back on sale.
  const setShown = async (event, shown) => {
    setError("");
    setVisibility(null);
    try {
      await tickets.update(event.id, { status: shown ? "On sale" : "Draft" });
    } catch (e) {
      setError(e?.message || "That could not be changed. Try again.");
    }
  };
  const toggleShown = (event) => {
    const shown = event.status === "Draft"; // what it is about to become
    if (soldTotals(event).sold > 0) setVisibility({ event, shown });
    else setShown(event, shown);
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

      {!tickets.isLoading && tickets.items.length > 0 && (
        <dl className="grid grid-cols-2 divide-x divide-white/10 border-y border-white/10 py-4 lg:grid-cols-4">
          <Stat label="On sale" value={`${tickets.items.filter((e) => e.status === "On sale").length} of ${tickets.items.length}`} />
          <Stat label="Tickets sold" value={all.seats === null ? all.sold : `${all.sold} / ${all.seats}`} />
          <Stat label="Ticket revenue" value={formatUGX(all.revenue)} mono />
          <Stat label="Tickets left" value={all.seats === null ? "No limit" : Math.max(0, all.seats - all.sold)} />
        </dl>
      )}

      {tickets.isLoading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-label="Loading tickets">
          {[0, 1, 2].map((n) => <div key={n} className="h-96 animate-pulse rounded-3xl bg-white/5" />)}
        </div>
      ) : tickets.items.length === 0 ? (
        <div className="relative flex flex-col items-center gap-4 overflow-hidden rounded-3xl border border-dashed border-white/15 px-6 py-16 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-2xl bg-brand/10 ring-1 ring-brand/30"><Ticket className="h-8 w-8 text-brand" aria-hidden="true" /></span>
          <h2 className="text-heading text-text-primary">No tickets posted yet</h2>
          <p className="max-w-md text-sm text-text-secondary">Post your first ticket: add a poster, the date and venue, then ticket types and prices. It goes live on the website when you set it to On sale, and you check people in at the door from here.</p>
          {canManage ? <Button onClick={() => setEditing("new")}><Plus className="h-4 w-4" aria-hidden="true" /> Post a ticket</Button> : <p className="text-xs text-text-muted">A Content Manager posts them.</p>}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {tickets.items.map((e, i) => {
            const t = soldTotals(e);
            const when = ticketWhenRange(e.startsAt, e.endsAt);
            const pct = t.seats ? Math.min(100, (t.sold / t.seats) * 100) : 0; // no bar to fill without a cap
            return (
              <article key={e.id} style={{ "--i": i }} className={cn("rise-in group flex flex-col overflow-hidden rounded-3xl border border-border-default bg-surface-card/60 transition-colors hover:border-white/20", e.status === "Closed" && "opacity-85")}>
                <PosterImage fill src={e.image} loading="lazy" className="aspect-[16/9]" imgClassName="transition-transform duration-700 group-hover:scale-[1.03]" />
                <div className="flex flex-1 flex-col gap-4 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="min-w-0 text-heading text-text-primary">{e.title}</h3>
                    <span className={cn("shrink-0 rounded-full border px-2.5 py-1 text-xs font-bold uppercase tracking-widest", CHIP[e.status])}>{e.status}</span>
                  </div>
                  <div className="flex flex-col gap-1 text-xs text-text-muted">
                    {when && <p className="flex items-center gap-2"><CalendarClock className="h-4 w-4 shrink-0" aria-hidden="true" /> {when}</p>}
                    {e.venue && <p className="flex items-center gap-2"><MapPin className="h-4 w-4 shrink-0" aria-hidden="true" /> <span className="truncate">{e.venue}</span></p>}
                  </div>
                  <ul className="flex flex-col divide-y divide-white/5 text-sm">
                    {e.types.map((ty) => {
                      const open = isUnlimited(ty.seats);
                      const full = !open && (ty.sold ?? 0) >= ty.seats;
                      return (
                        <li key={ty.id} className="flex items-baseline gap-2 py-1.5">
                          <span className="flex min-w-0 flex-1 items-center gap-1.5 text-text-secondary" title={eventTicketCodes && ty.restricted ? `${ty.name} (needs an access code)` : ty.name}>
                            {eventTicketCodes && ty.restricted && <Lock className="h-3 w-3 shrink-0 text-brand" aria-label="Needs an access code" />}
                            <span className="break-words">{ty.name}</span>
                          </span>
                          {typeWindow(ty) !== "open" && <span className="shrink-0 rounded-full border border-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-text-muted">{typeWindow(ty) === "upcoming" ? "Opens soon" : "Ended"}</span>}
                          <span className="shrink-0 font-mono text-xs text-text-secondary">{priceLabel(ty.priceUGX, formatUGX)}</span>
                          <span className={cn("w-24 shrink-0 text-right font-mono text-xs tabular-nums", full ? "font-bold text-danger" : "text-text-muted")}>{open ? `${ty.sold ?? 0} · no limit` : `${ty.sold ?? 0}/${ty.seats}`}</span>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="mt-auto">
                    <div className="mb-2 flex items-baseline justify-between text-sm">
                      <span className="text-text-secondary"><strong className="text-text-primary">{t.sold}</strong>{t.seats === null ? " sold" : ` of ${t.seats} sold`}</span>
                      <strong className="font-mono text-text-primary">{formatUGX(t.revenue)}</strong>
                    </div>
                    {t.seats !== null && (
                      <div className="h-1.5 overflow-hidden rounded-full bg-white/10" role="img" aria-label={`${t.sold} of ${t.seats} tickets sold`}>
                        <div className="h-full rounded-full bg-brand transition-[width] duration-700" style={{ width: `${pct}%` }} />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-1 border-t border-white/5 pt-3">
                    {canManage && (
                      <button
                        type="button"
                        onClick={() => toggleShown(e)}
                        disabled={tickets.isSaving}
                        title={e.status === "Draft" ? "Show it on the website and open sales" : "Take it off the website (the Studio still has it)"}
                        className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3 text-xs font-bold uppercase tracking-widest text-text-secondary hover:bg-white/5 hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {e.status === "Draft" ? <Eye className="h-4 w-4" aria-hidden="true" /> : <EyeOff className="h-4 w-4" aria-hidden="true" />}
                        {e.status === "Draft" ? "Show" : "Hide"}
                      </button>
                    )}
                    <Link to={`/studio/tickets/${e.id}/preview`} className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-xs font-bold uppercase tracking-widest text-text-secondary hover:bg-white/5 hover:text-text-primary">
                      <Eye className="h-4 w-4" aria-hidden="true" /> Preview
                    </Link>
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
        <TicketForm
          event={editing === "new" ? null : editing}
          onCancel={closeEditor}
          onSave={async (data, articleId, makePost) => {
            const saved = await (editing === "new" ? tickets.create(data) : tickets.update(editing.id, data));
            const ticketId = editing === "new" ? saved.id : editing.id;
            await syncArticle(ticketId, articleId);
            // A draft Event post with the ticket's title and day, so the two match (or are linked, when the server holds links).
            if (makePost) await news.create(eventPostFrom(data, eventTicketLink ? ticketId : undefined));
            closeEditor();
          }}
        />
      )}
      <Modal isOpen={Boolean(visibility)} onClose={() => setVisibility(null)} title={visibility?.shown ? "Show on the website?" : "Hide from the website?"} size="sm">
        {visibility && (
          <>
            <p className="mb-6 text-sm leading-relaxed text-text-secondary">
              {visibility.shown
                ? `"${visibility.event.title}" will appear on the Tickets page and people can buy it again.`
                : `"${visibility.event.title}" has ${soldTotals(visibility.event).sold} ticket${soldTotals(visibility.event).sold === 1 ? "" : "s"} sold. Hiding it takes its page off the website, so nobody can buy it or open its page until you show it again. Tickets already sold still work at the door.`}
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button onClick={() => setShown(visibility.event, visibility.shown)} className="flex-1">{visibility.shown ? "Show it" : "Hide it"}</Button>
              <Button variant="ghost" onClick={() => setVisibility(null)} className="flex-1">Cancel</Button>
            </div>
          </>
        )}
      </Modal>
      <ConfirmDialog
        isOpen={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={tickets.isRemoving}
        itemName={deleting?.title}
        itemDetail={[
          deleting && soldTotals(deleting).sold ? `${soldTotals(deleting).sold} tickets were sold: close it instead of deleting` : "",
          deleting && eventTicketLink && news.items.find((a) => a.ticketEventId === deleting.id) ? `It is linked to the news post "${news.items.find((a) => a.ticketEventId === deleting.id).title}", which will lose its Get tickets button.` : "",
        ].filter(Boolean).join(". ")}
      />
    </div>
  );
}
