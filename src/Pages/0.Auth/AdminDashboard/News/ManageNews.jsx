import React, { useState } from "react";
import { Icon } from "@iconify/react";
import { newsEventsData as initialNews } from "./newsData";

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      ></div>
      <div className="relative w-full max-w-lg bg-surface-elevated border border-border-subtle rounded-2xl shadow-2xl z-10 max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-border-subtle sticky top-0 bg-surface-elevated z-10">
          <h2 className="text-text-primary font-bold text-lg">{title}</h2>
          <button
            onClick={onClose}
            className="text-text-muted hover:text-text-primary cursor-pointer"
          >
            <Icon icon="mdi:close" className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

const ManageNews = () => {
  const [articles, setArticles] = useState(initialNews);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    excerpt: "",
    category: "Blog",
    date: "",
    image: "",
    status: "Draft",
  });

  const categories = ["All", "Event", "Announcement", "Blog", "News"];
  const inputClass =
    "w-full bg-surface-primary border border-border-subtle text-text-primary text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-brand transition-colors";
  const labelClass =
    "text-text-secondary text-xs font-bold uppercase tracking-widest mb-1";

  const resetForm = () =>
    setFormData({
      title: "",
      excerpt: "",
      category: "Blog",
      date: "",
      image: "",
      status: "Draft",
    });

  const filteredNews = articles.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.excerpt.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      filterCategory === "All" || item.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const openAdd = () => {
    resetForm();
    setIsAddOpen(true);
  };
  const openEdit = (article) => {
    setFormData({ ...article });
    setSelectedArticle(article);
    setIsEditOpen(true);
  };
  const openDelete = (article) => {
    setSelectedArticle(article);
    setIsDeleteOpen(true);
  };

  const handleAdd = (e) => {
    e.preventDefault();
    const newArticle = {
      ...formData,
      id: `news_${Date.now().toString().slice(-3)}`,
      date: formData.date || new Date().toISOString().split("T")[0],
    };
    setArticles((prev) => [newArticle, ...prev]);
    setIsAddOpen(false);
    resetForm();
  };

  const handleEdit = (e) => {
    e.preventDefault();
    setArticles((prev) =>
      prev.map((a) =>
        a.id === selectedArticle.id
          ? { ...formData, id: selectedArticle.id }
          : a,
      ),
    );
    setIsEditOpen(false);
    resetForm();
  };

  const handleDelete = () => {
    setArticles((prev) => prev.filter((a) => a.id !== selectedArticle.id));
    setIsDeleteOpen(false);
    setSelectedArticle(null);
  };

  const ArticleForm = ({ onSubmit, submitLabel }) => (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <div className="flex flex-col">
        <label className={labelClass}>Title</label>
        <input
          className={inputClass}
          value={formData.title}
          onChange={(e) =>
            setFormData((p) => ({ ...p, title: e.target.value }))
          }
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
          onChange={(e) =>
            setFormData((p) => ({ ...p, image: e.target.value }))
          }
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

  return (
    <div className="w-full flex justify-center py-2 relative z-0">
      <div className="absolute inset-0 z-[-1] pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-[300px] h-[300px] bg-brand/5 rounded-full blur-[80px]"></div>
      </div>
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h1 className="text-3xl font-bold text-text-primary mb-2">
              News & Events
            </h1>
            <p className="text-text-muted text-sm">
              Manage blog posts, announcements, and event coverage for the
              public audience.
            </p>
          </div>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 bg-brand text-surface-primary px-6 py-3 rounded-xl font-bold text-sm tracking-wide hover:bg-brand-light transition-colors shadow-[0_0_15px_rgba(246,125,18,0.3)] cursor-pointer"
          >
            <Icon icon="mdi:newspaper-plus" className="w-5 h-5" />
            <span>New Article</span>
          </button>
        </div>

        <div className="w-full bg-surface-card border border-border-subtle rounded-2xl p-4 flex flex-col sm:flex-row gap-4 justify-between items-center mb-6">
          <div className="relative w-full sm:w-96">
            <Icon
              icon="mdi:magnify"
              className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted w-5 h-5"
            />
            <input
              type="text"
              placeholder="Search articles..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-surface-primary border border-border-subtle text-text-primary text-sm rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:border-brand transition-colors"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-colors cursor-pointer ${filterCategory === cat ? "bg-brand text-surface-primary" : "border border-border-subtle text-text-secondary hover:text-text-primary hover:bg-surface-card"}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredNews.map((article) => (
            <div
              key={article.id}
              className="bg-surface-card border border-border-subtle rounded-2xl overflow-hidden shadow-lg hover:border-brand/40 transition-all duration-300 group flex flex-col"
            >
              <div className="w-full h-48 overflow-hidden relative">
                {article.image ? (
                  <img
                    src={article.image}
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full bg-surface-primary flex items-center justify-center">
                    <Icon
                      icon="mdi:image-outline"
                      className="w-12 h-12 text-text-disabled"
                    />
                  </div>
                )}
                <div className="absolute top-3 left-3 flex gap-2">
                  <span className="px-3 py-1 bg-surface-primary/80 backdrop-blur-sm text-text-primary rounded-full text-[10px] font-bold uppercase tracking-widest border border-border-default">
                    {article.category}
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${article.status === "Published" ? "bg-success-muted text-success border border-success/20" : "bg-warning-muted text-warning border border-warning/20"}`}
                  >
                    {article.status}
                  </span>
                </div>
              </div>
              <div className="p-6 flex flex-col flex-1">
                <span className="text-text-muted text-xs mb-2">
                  {article.date}
                </span>
                <h3 className="text-text-primary font-bold text-lg mb-3 leading-snug">
                  {article.title}
                </h3>
                <p className="text-text-secondary text-sm leading-relaxed mb-6 flex-1">
                  {article.excerpt}
                </p>
                <div className="flex items-center justify-between mt-auto pt-4 border-t border-border-subtle">
                  <button
                    onClick={() => openEdit(article)}
                    className="text-brand text-xs font-bold uppercase tracking-widest hover:text-brand-light transition-colors cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => openDelete(article)}
                    className="text-danger text-xs font-bold uppercase tracking-widest hover:text-red-400 transition-colors cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Create New Article"
      >
        <ArticleForm onSubmit={handleAdd} submitLabel="Publish Article" />
      </Modal>
      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Edit Article"
      >
        <ArticleForm onSubmit={handleEdit} submitLabel="Save Changes" />
      </Modal>
      <Modal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        title="Confirm Deletion"
      >
        <div className="flex flex-col items-center gap-6 text-center">
          <div className="w-16 h-16 rounded-full bg-danger-muted flex items-center justify-center">
            <Icon icon="mdi:alert-outline" className="w-8 h-8 text-danger" />
          </div>
          <p className="text-text-secondary text-sm">
            Are you sure you want to delete{" "}
            <strong className="text-text-primary">
              "{selectedArticle?.title}"
            </strong>
            ? This action cannot be undone.
          </p>
          <div className="flex gap-4 w-full">
            <button
              onClick={() => setIsDeleteOpen(false)}
              className="flex-1 py-3 border border-border-subtle rounded-xl text-text-secondary font-bold text-sm hover:bg-surface-card transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              className="flex-1 py-3 bg-danger text-white rounded-xl font-bold text-sm hover:brightness-110 transition-all cursor-pointer"
            >
              Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ManageNews;
