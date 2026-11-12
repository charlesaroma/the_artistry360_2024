/* Studio News And Events */
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { eventPaymentLink, eventTicketLink, newsResource, ticketEventsResource, useCollection, useOptionLists } from "@/store/tanstackStore/queries/admin";
import Modal from "@/components/ui/Modal";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import NewsHeader from "@/StudioDashboard/pages/4.website/news/sections/NewsHeader";
import NewsToolbar from "@/StudioDashboard/pages/4.website/news/sections/NewsToolbar";
import ArticleCard from "@/StudioDashboard/pages/4.website/news/sections/ArticleCard";
import ArticleForm from "@/StudioDashboard/pages/4.website/news/sections/ArticleForm";
import TicketForm from "@/StudioDashboard/pages/4.website/tickets/sections/TicketForm";
import Icon from "@/components/ui/Icon";
import { List, Newspaper, Search } from "lucide-react";
import { isHttpsUrl } from "@/utils/links";
import { matchTicketForEvent } from "@/utils/tickets";

const EMPTY_ARTICLE = { title: "", excerpt: "", content: "", location: "", category: "Blog", date: "", image: "", status: "Draft", paymentUrl: "" };

// What a new ticket starts with when it is made from an article. The time is a starting guess to check.
const ticketPrefill = (a) => ({
  title: a.title,
  description: a.excerpt,
  image: a.image,
  venue: a.location ?? "",
  ...(a.date ? { startsAt: `${a.date}T18:00` } : {}),
});

// The ticket link goes to the server only when it has the field; a link on a non-Event article is dropped.
const forServer = (data) => {
  const { ticketEventId, paymentUrl, ...base } = data;
  // The payment link likewise: only when the server has the field, only on Events, empty clears it.
  const rest = eventPaymentLink ? { ...base, paymentUrl: data.category === "Event" && paymentUrl?.trim() ? paymentUrl.trim() : null } : base;
  if (!eventTicketLink) return rest;
  if (ticketEventId && data.category === "Event") return { ...rest, ticketEventId };
  return ticketEventId === undefined ? rest : { ...rest, ticketEventId: null };
};

/** A payment link that is typed but is not a full https:// address. */
const badPaymentLink = (a) => eventPaymentLink && a.category === "Event" && Boolean(a.paymentUrl?.trim()) && !isHttpsUrl(a.paymentUrl.trim());

const pad = (n) => String(n).padStart(2, "0");
const localIso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

const StudioNews = () => {
  {/* State */}
  const news = useCollection(newsResource);
  const articles = news.items;
  const tickets = useCollection(ticketEventsResource);
  const [creatingTicket, setCreatingTicket] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [formData, setFormData] = useState(EMPTY_ARTICLE);

  {
    /* Helpers & Filtering */
  }
  // The same list the article form adds to, plus any category already in use.
  const { newsCategories } = useOptionLists();
  const categories = ["All", ...new Set([...newsCategories, ...articles.map((a) => a.category)].filter(Boolean))];
  const resetForm = () => setFormData(EMPTY_ARTICLE);

  // The ticket for an Event row: the one the server links, else the one with the same title on the event's day.
  // Drafts count here so the row can say "Draft: not shown to visitors".
  const ticketFor = (a) => (a.category !== "Event" ? null : (eventTicketLink && tickets.items.find((t) => t.id === a.ticketEventId)) || matchTicketForEvent(a, tickets.items, { drafts: true }));

  // Without server links, a ticket is tied to an event by title and day: take the event's, keep the ticket's
  // time of day (and its length, if it has an end).
  const matchTicket = async (ticket) => {
    if (!formData.title.trim() || !formData.date) return;
    const old = new Date(ticket.startsAt);
    const hasTime = !Number.isNaN(old.getTime());
    const startsAt = `${formData.date}T${hasTime ? `${pad(old.getHours())}:${pad(old.getMinutes())}` : "18:00"}`;
    const patch = { title: formData.title.trim(), startsAt };
    if (hasTime && ticket.endsAt) {
      const end = new Date(ticket.endsAt);
      if (!Number.isNaN(end.getTime())) patch.endsAt = localIso(new Date(end.getTime() + (new Date(startsAt) - old)));
    }
    try {
      await tickets.update(ticket.id, patch);
    } catch {
      // The error toast comes from the query client.
    }
  };

  const filteredNews = articles.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.excerpt.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      filterCategory === "All" || item.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  {
    /* Handlers */
  }
  const openAdd = () => {
    resetForm();
    setIsAddOpen(true);
  };
  const openEdit = (a) => {
    setFormData({ ...a });
    setSelectedArticle(a);
    setIsEditOpen(true);
  };
  // ?edit=<id> (the preview's Edit button) opens that article's form once.
  const [params, setParams] = useSearchParams();
  const editId = params.get("edit");
  const [linkedEdit, setLinkedEdit] = useState(null);
  if (editId && editId !== linkedEdit && articles.length) {
    setLinkedEdit(editId);
    const linked = articles.find((a) => a.id === editId);
    if (linked) openEdit(linked);
  }
  const closeEdit = () => {
    setIsEditOpen(false);
    if (editId) setParams((p) => { p.delete("edit"); return p; }, { replace: true });
  };
  const openDelete = (a) => {
    setSelectedArticle(a);
    setIsDeleteOpen(true);
  };

  // One save at a time: a second click or Enter while one is running is ignored. A failed save keeps the form
  // open with what was typed (the error toast comes from the query client).
  // A ticket belongs to one article: linking it here takes it off any other.
  const moveTicketHere = async (ticketEventId, keepId) => {
    if (!eventTicketLink || !ticketEventId) return;
    for (const other of articles.filter((a) => a.ticketEventId === ticketEventId && a.id !== keepId)) {
      await news.update(other.id, { ticketEventId: null });
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (news.isSaving || badPaymentLink(formData)) return;
    try {
      const created = await news.create(
        forServer({
          ...formData,
          date: formData.date || new Date().toISOString().split("T")[0],
        }),
      );
      await moveTicketHere(formData.ticketEventId, created?.id);
    } catch {
      return;
    }
    setIsAddOpen(false);
    resetForm();
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    if (news.isSaving || badPaymentLink(formData)) return;
    try {
      await news.update(selectedArticle.id, forServer(formData));
      await moveTicketHere(formData.ticketEventId, selectedArticle.id);
    } catch {
      return;
    }
    closeEdit();
    resetForm();
  };

  const handleDelete = async () => {
    await news.remove(selectedArticle.id);
    setIsDeleteOpen(false);
    setSelectedArticle(null);
  };

  return (
    <div className="w-full flex justify-center py-2 relative z-0 overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 z-[-1] pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-[300px] h-[300px] bg-brand/5 rounded-full blur-[80px]"></div>
      </div>

      {/* Main Content */}
      <div className="w-full max-w-7xl mx-auto">
        <NewsHeader onNewArticle={openAdd} />
        <NewsToolbar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          categories={categories}
          filterCategory={filterCategory}
          onFilterChange={setFilterCategory}
        />

        {/* Control Center Table-System (News Archive) */}
        <div className="bg-surface-elevated/40 backdrop-blur-2xl border border-white/10 rounded-3xl overflow-hidden shadow-[0_32px_120px_rgba(0,0,0,0.4)] relative">
          {/* Header Stats / Deco */}
          <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none" aria-hidden="true">
            <Icon icon={Newspaper} className="w-32 h-32" />
          </div>

          <div className="px-6 py-5 border-b border-white/10 bg-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-brand/10 border border-brand/20 rounded-xl flex items-center justify-center text-brand">
                <Icon icon={List} className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-black text-text-primary uppercase tracking-widest italic">
                  Live News Archive
                </h4>
                <p className="text-xs text-text-muted font-bold uppercase tracking-[0.2em] mt-0.5">
                  System ID: <span className="text-brand">ARCH-26-CORE</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="text-right">
                <span className="text-xs text-text-muted uppercase font-black block mb-0.5">
                  Total Live
                </span>
                <span className="text-xl font-mono text-brand font-bold leading-none">
                  {articles.length}
                </span>
              </div>
              <div className="h-8 w-px bg-white/10"></div>
              <div className="text-right">
                <span className="text-xs text-text-muted uppercase font-black block mb-0.5">
                  Active Filters
                </span>
                <span className="text-xl font-mono text-text-primary font-bold leading-none">
                  {filteredNews.length}
                </span>
              </div>
            </div>
          </div>

          {/* List Area */}
          <div className="p-4 sm:p-6 flex flex-col gap-3 min-h-[400px]">
            {filteredNews.length > 0 ? (
              filteredNews.map((article) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                  onEdit={openEdit}
                  onDelete={openDelete}
                  ticket={ticketFor(article)}
                />
              ))
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-20">
                <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mb-6 border border-white/10">
                  <Icon
                    icon={Search}
                    className="w-10 h-10 text-text-muted"
                  />
                </div>
                <h5 className="text-text-primary font-bold mb-1">
                  No Entries Detected
                </h5>
                <p className="text-xs text-text-muted max-w-[200px]">
                  The database returned zero results for your current criteria.
                </p>
                <button
                  onClick={() => {
                    setSearchTerm("");
                    setFilterCategory("All");
                  }}
                  className="mt-6 px-6 py-2 bg-brand/10 hover:bg-brand/20 text-brand text-xs font-black uppercase tracking-widest rounded-full border border-brand/20 transition-all cursor-pointer"
                >
                  Reset Core Filters
                </button>
              </div>
            )}
          </div>

          {/* Footer Bar */}
          <div className="px-6 py-4 bg-black/20 border-t border-white/5 flex items-center justify-between text-xs text-text-muted font-black uppercase tracking-widest">
            <span>Control Center v2.4.0</span>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 bg-success rounded-full"></div>
                Sync Status: Nominal
              </span>
              <span className="opacity-40">|</span>
              <span>Encrypted Access Verified</span>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <Modal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Create New Article"
        dismissable={!news.isSaving && !creatingTicket}
      >
        <ArticleForm
          formData={formData}
          setFormData={setFormData}
          onSubmit={handleAdd}
          submitLabel="Publish Article"
          saving={news.isSaving}
          onCreateTicket={() => setCreatingTicket(true)}
          onMatchTicket={matchTicket}
        />
      </Modal>
      <Modal
        isOpen={isEditOpen}
        onClose={closeEdit}
        title="Edit Article"
        dismissable={!news.isSaving && !creatingTicket}
      >
        <ArticleForm
          formData={formData}
          setFormData={setFormData}
          onSubmit={handleEdit}
          submitLabel="Save Changes"
          saving={news.isSaving}
          onCreateTicket={() => setCreatingTicket(true)}
          onMatchTicket={matchTicket}
        />
      </Modal>
      {/* Made from an article's form, so it sits beside the modals (not inside the article's <form>). */}
      {creatingTicket && (
        <TicketForm
          event={null}
          prefill={ticketPrefill(formData)}
          onCancel={() => setCreatingTicket(false)}
          onSave={async (data) => {
            const created = await tickets.create(data);
            setFormData((p) => ({ ...p, ticketEventId: created.id }));
            setCreatingTicket(false);
          }}
        />
      )}
      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDelete}
        loading={news.isRemoving}
        itemName={`"${selectedArticle?.title}"`}
      />
    </div>
  );
};

export default StudioNews;
