import React from "react";

const inputClass =
  "w-full bg-surface-primary border border-border-subtle text-text-primary text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-brand transition-colors";
const labelClass =
  "text-text-secondary text-xs font-bold uppercase tracking-widest mb-1";

const ArticleForm = ({ formData, setFormData, onSubmit, submitLabel }) => (
  <form onSubmit={onSubmit} className="flex flex-col gap-5">
    <div className="flex flex-col">
      <label className={labelClass}>Title</label>
      <input
        className={inputClass}
        value={formData.title}
        onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
        required
        placeholder="Article headline..."
      />
    </div>
    <div className="flex flex-col">
      <label className={labelClass}>Excerpt</label>
      <textarea
        className={inputClass + " min-h-[80px] resize-y"}
        value={formData.excerpt}
        onChange={(e) =>
          setFormData((p) => ({ ...p, excerpt: e.target.value }))
        }
        required
        placeholder="Brief summary..."
      />
    </div>
    <div className="grid grid-cols-2 gap-4">
      <div className="flex flex-col">
        <label className={labelClass}>Category</label>
        <select
          className={inputClass + " cursor-pointer"}
          value={formData.category}
          onChange={(e) =>
            setFormData((p) => ({ ...p, category: e.target.value }))
          }
        >
          <option value="Event">Event</option>
          <option value="Announcement">Announcement</option>
          <option value="Blog">Blog</option>
          <option value="News">News</option>
        </select>
      </div>
      <div className="flex flex-col">
        <label className={labelClass}>Status</label>
        <select
          className={inputClass + " cursor-pointer"}
          value={formData.status}
          onChange={(e) =>
            setFormData((p) => ({ ...p, status: e.target.value }))
          }
        >
          <option value="Draft">Draft</option>
          <option value="Published">Published</option>
        </select>
      </div>
    </div>
    <div className="flex flex-col">
      <label className={labelClass}>Date</label>
      <input
        type="date"
        className={inputClass + " cursor-pointer"}
        value={formData.date}
        onChange={(e) => setFormData((p) => ({ ...p, date: e.target.value }))}
      />
    </div>
    <div className="flex flex-col">
      <label className={labelClass}>Image URL</label>
      <input
        className={inputClass}
        value={formData.image}
        onChange={(e) => setFormData((p) => ({ ...p, image: e.target.value }))}
        placeholder="https://..."
      />
    </div>
    <button
      type="submit"
      className="w-full bg-brand text-surface-primary py-3 rounded-xl font-bold text-sm uppercase tracking-widest hover:bg-brand-light transition-colors cursor-pointer mt-2"
    >
      {submitLabel}
    </button>
  </form>
);

export default ArticleForm;
