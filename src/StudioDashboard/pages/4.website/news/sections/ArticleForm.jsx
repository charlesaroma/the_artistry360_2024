/* Article Form */
import CreatableSelect from "@/StudioDashboard/components/CreatableSelect";
import Select from "@/components/dashboard/Select";
import Button from "@/components/ui/Button";
import TicketLinkField from "./TicketLinkField";
import PhotoField from "@/components/dashboard/PhotoField";
import { eventPaymentLink, useAddOption, useOptionLists } from "@/store/tanstackStore/queries/admin";
import { isHttpsUrl } from "@/utils/links";

const inputClass =
  "w-full bg-surface-primary border border-border-subtle text-text-primary text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-brand transition-colors";
const labelClass =
  "text-text-secondary text-xs font-bold uppercase tracking-widest mb-1";

// News categories are a shared, editable list. The current value stays listed even if it was removed from the list.
function CategoryField({ value, onChange }) {
  const { newsCategories } = useOptionLists();
  const add = useAddOption("newsCategories");
  const options = [...new Set([...newsCategories, value].filter(Boolean))].map((c) => ({ value: c, label: c }));
  return <CreatableSelect label="Category" noun="category" value={value} onChange={onChange} options={options} onCreate={add} />;
}

// The article or event editor. The parent owns formData, so the same form serves New and Edit.
const ArticleForm = ({ formData, setFormData, onSubmit, submitLabel, saving = false, onCreateTicket, onMatchTicket }) => (
  <form onSubmit={onSubmit} className="flex flex-col gap-5">
    <div className="flex flex-col">
      <label className={labelClass}>Title</label>
      <input
        className={inputClass}
        value={formData.title}
        onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
        required
        placeholder="Article headline or event title..."
      />
    </div>

    <div className="flex flex-col">
      <label className={labelClass}>Excerpt / Short Summary</label>
      <textarea
        className={inputClass + " min-h-[80px] resize-y"}
        value={formData.excerpt}
        onChange={(e) =>
          setFormData((p) => ({ ...p, excerpt: e.target.value }))
        }
        required
        placeholder="Brief summary shown on cards..."
      />
    </div>

    {/* Shown on the article's preview page; the excerpt is what cards show. */}
    <div className="flex flex-col">
      <label className={labelClass}>Full Content (Optional)</label>
      <textarea
        className={inputClass + " min-h-[140px] resize-y"}
        value={formData.content ?? ""}
        onChange={(e) =>
          setFormData((p) => ({ ...p, content: e.target.value }))
        }
        placeholder="Full story, schedule, workshop overview, or requirements for the preview page..."
      />
    </div>

    <div className="grid grid-cols-2 gap-4">
      <CategoryField value={formData.category} onChange={(category) => setFormData((p) => ({ ...p, category }))} />
      <div className="flex flex-col">
        <label className={labelClass}>Status</label>
        <Select
          value={formData.status}
          onChange={(e) => setFormData((p) => ({ ...p, status: e.target.value }))}
        >
          <option value="Draft">Draft</option>
          <option value="Published">Published</option>
        </Select>
      </div>
    </div>

    {/* Dates: one day, or a range for a multi-day event. The end can't be before the start. */}
    <div className="grid grid-cols-2 gap-4">
      <div className="flex flex-col">
        <label htmlFor="article-date" className={labelClass}>Date / Start Date</label>
        <input
          id="article-date"
          type="date"
          className={inputClass + " cursor-pointer"}
          value={formData.date}
          onChange={(e) => setFormData((p) => ({ ...p, date: e.target.value }))}
        />
      </div>
      <div className="flex flex-col">
        <label htmlFor="article-end" className={labelClass}>Ends (optional)</label>
        <input
          id="article-end"
          type="date"
          min={formData.date || undefined}
          className={inputClass + " cursor-pointer"}
          value={formData.endDate ?? ""}
          // A cleared end date is removed rather than saved as empty.
          onChange={(e) => setFormData((p) => ({ ...p, endDate: e.target.value || undefined }))}
        />
      </div>
    </div>

    <div className="flex flex-col">
      <label className={labelClass}>Location / Venue (Optional)</label>
      <input
        className={inputClass}
        value={formData.location ?? ""}
        onChange={(e) => setFormData((p) => ({ ...p, location: e.target.value }))}
        placeholder="e.g. The Artistry360 Studios, Kampala or Online"
      />
    </div>

    <TicketLinkField formData={formData} setFormData={setFormData} onCreateTicket={onCreateTicket} onMatchTicket={onMatchTicket} />

    {/* For events paid outside the ticket system. A ticket on sale takes this button's place. */}
    {eventPaymentLink && formData.category === "Event" && (
      <div className="flex flex-col">
        <label className={labelClass} htmlFor="payment-link">Payment link (optional)</label>
        <input
          id="payment-link"
          type="url"
          inputMode="url"
          className={inputClass}
          value={formData.paymentUrl ?? ""}
          onChange={(e) => setFormData((p) => ({ ...p, paymentUrl: e.target.value }))}
          placeholder="https://"
          aria-invalid={Boolean(formData.paymentUrl?.trim() && !isHttpsUrl(formData.paymentUrl.trim()))}
        />
        <p className={`mt-1 text-xs ${formData.paymentUrl?.trim() && !isHttpsUrl(formData.paymentUrl.trim()) ? "font-semibold text-danger" : "text-text-muted"}`}>
          {formData.paymentUrl?.trim() && !isHttpsUrl(formData.paymentUrl.trim())
            ? "Use the full link, starting with https://"
            : "Shown as Pay for event on this event's page when it has no ticket on sale."}
        </p>
      </div>
    )}

    {/* Cover Image */}
    <PhotoField
      label="Cover image"
      value={formData.image}
      onChange={(image) => setFormData((p) => ({ ...p, image }))}
      aspect="aspect-square"
      fit="contain"
      maxWidth={1200}
      hint="Any shape works: a portrait or square poster is shown whole. Upload from device or paste an https link."
    />

    <Button type="submit" loading={saving} className="w-full mt-2">
      {saving ? "Saving…" : submitLabel}
    </Button>
  </form>
);

export default ArticleForm;

