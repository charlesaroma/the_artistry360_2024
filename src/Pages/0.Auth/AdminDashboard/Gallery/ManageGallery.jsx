import React, { useState } from "react";
import { Icon } from "@iconify/react";
import { galleryItems as initialGallery } from "./galleryData";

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

const ManageGallery = () => {
  const [items, setItems] = useState(initialGallery);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    category: "Events",
    image: "",
    status: "Visible",
  });

  const categories = [
    "All",
    ...new Set(initialGallery.map((item) => item.category)),
  ];
  const inputClass =
    "w-full bg-surface-primary border border-border-subtle text-text-primary text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-brand transition-colors";
  const labelClass =
    "text-text-secondary text-xs font-bold uppercase tracking-widest mb-1";

  const resetForm = () =>
    setFormData({
      title: "",
      category: "Events",
      image: "",
      status: "Visible",
    });

  const filteredGallery = items.filter((item) => {
    const matchesSearch = item.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesCategory =
      filterCategory === "All" || item.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const openUpload = () => {
    resetForm();
    setIsUploadOpen(true);
  };
  const openEdit = (item) => {
    setFormData({ ...item });
    setSelectedItem(item);
    setIsEditOpen(true);
  };
  const openDelete = (item) => {
    setSelectedItem(item);
    setIsDeleteOpen(true);
  };

  const handleUpload = (e) => {
    e.preventDefault();
    const newItem = {
      ...formData,
      id: `gal_${Date.now().toString().slice(-3)}`,
    };
    setItems((prev) => [newItem, ...prev]);
    setIsUploadOpen(false);
    resetForm();
  };

  const handleEdit = (e) => {
    e.preventDefault();
    setItems((prev) =>
      prev.map((i) =>
        i.id === selectedItem.id ? { ...formData, id: selectedItem.id } : i,
      ),
    );
    setIsEditOpen(false);
    resetForm();
  };

  const handleDelete = () => {
    setItems((prev) => prev.filter((i) => i.id !== selectedItem.id));
    setIsDeleteOpen(false);
    setSelectedItem(null);
  };

  const toggleVisibility = (id) => {
    setItems((prev) =>
      prev.map((i) =>
        i.id === id
          ? { ...i, status: i.status === "Visible" ? "Hidden" : "Visible" }
          : i,
      ),
    );
  };

  const GalleryForm = ({ onSubmit, submitLabel }) => (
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
          placeholder="e.g. Annual Showcase 2025"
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
            <option value="Events">Events</option>
            <option value="Portraits">Portraits</option>
            <option value="Productions">Productions</option>
            <option value="Training">Training</option>
          </select>
        </div>
        <div className="flex flex-col">
          <label className={labelClass}>Visibility</label>
          <select
            className={inputClass + " cursor-pointer"}
            value={formData.status}
            onChange={(e) =>
              setFormData((p) => ({ ...p, status: e.target.value }))
            }
          >
            <option value="Visible">Visible</option>
            <option value="Hidden">Hidden</option>
          </select>
        </div>
      </div>
      <div className="flex flex-col">
        <label className={labelClass}>Image URL</label>
        <input
          className={inputClass}
          value={formData.image}
          onChange={(e) =>
            setFormData((p) => ({ ...p, image: e.target.value }))
          }
          required
          placeholder="https://images.unsplash.com/..."
        />
      </div>
      {formData.image && (
        <div className="rounded-xl overflow-hidden border border-border-subtle">
          <img
            src={formData.image}
            alt="Preview"
            className="w-full h-40 object-cover"
          />
        </div>
      )}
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
        <div className="absolute bottom-1/4 left-1/4 w-[300px] h-[300px] bg-info/5 rounded-full blur-[80px]"></div>
      </div>
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h1 className="text-3xl font-bold text-text-primary mb-2">
              Manage Gallery
            </h1>
            <p className="text-text-muted text-sm">
              Upload, organize, and control the visibility of photos featured on
              the public gallery page.
            </p>
          </div>
          <button
            onClick={openUpload}
            className="flex items-center gap-2 bg-brand text-surface-primary px-6 py-3 rounded-xl font-bold text-sm tracking-wide hover:bg-brand-light transition-colors shadow-[0_0_15px_rgba(246,125,18,0.3)] cursor-pointer"
          >
            <Icon icon="mdi:image-plus" className="w-5 h-5" />
            <span>Upload Photo</span>
          </button>
        </div>

        <div className="w-full bg-surface-card border border-border-subtle rounded-2xl p-4 flex flex-col sm:flex-row gap-4 justify-between items-center mb-6">
          <div className="relative w-full sm:w-80">
            <Icon
              icon="mdi:magnify"
              className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted w-5 h-5"
            />
            <input
              type="text"
              placeholder="Search photos..."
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

        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredGallery.map((item) => (
            <div
              key={item.id}
              className="relative group bg-surface-card border border-border-subtle rounded-xl overflow-hidden shadow-lg hover:border-brand/40 transition-all duration-300 cursor-pointer"
            >
              <img
                src={item.image}
                alt={item.title}
                className="w-full h-52 object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-surface-primary/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-3 p-4">
                <h4 className="text-text-primary font-bold text-sm text-center leading-tight">
                  {item.title}
                </h4>
                <span className="px-3 py-1 bg-brand/20 text-brand rounded-full text-[10px] font-bold uppercase tracking-widest">
                  {item.category}
                </span>
                <div className="flex gap-3 mt-2">
                  <button
                    onClick={() => openEdit(item)}
                    className="p-2 bg-surface-card border border-border-subtle rounded-lg text-text-primary hover:bg-brand hover:text-surface-primary transition-colors cursor-pointer"
                    title="Edit"
                  >
                    <Icon icon="mdi:pencil-outline" className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => toggleVisibility(item.id)}
                    className={`p-2 border rounded-lg transition-colors cursor-pointer ${item.status === "Visible" ? "bg-success-muted text-success border-success/20 hover:bg-success hover:text-surface-primary" : "bg-danger-muted text-danger border-danger/20 hover:bg-danger hover:text-surface-primary"}`}
                    title={item.status === "Visible" ? "Hide" : "Show"}
                  >
                    <Icon
                      icon={
                        item.status === "Visible"
                          ? "mdi:eye-outline"
                          : "mdi:eye-off-outline"
                      }
                      className="w-5 h-5"
                    />
                  </button>
                  <button
                    onClick={() => openDelete(item)}
                    className="p-2 bg-danger-muted text-danger border border-danger/20 rounded-lg hover:bg-danger hover:text-surface-primary transition-colors cursor-pointer"
                    title="Delete"
                  >
                    <Icon icon="mdi:delete-outline" className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className="absolute top-2 right-2">
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${item.status === "Visible" ? "bg-success-muted text-success border border-success/20" : "bg-danger-muted text-danger border border-danger/20"}`}
                >
                  {item.status}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 text-center">
          <p className="text-text-muted text-sm">
            Showing {filteredGallery.length} of {items.length} gallery items
          </p>
        </div>
      </div>

      <Modal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        title="Upload New Photo"
      >
        <GalleryForm onSubmit={handleUpload} submitLabel="Upload Photo" />
      </Modal>
      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Edit Photo"
      >
        <GalleryForm onSubmit={handleEdit} submitLabel="Save Changes" />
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
              "{selectedItem?.title}"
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

export default ManageGallery;
