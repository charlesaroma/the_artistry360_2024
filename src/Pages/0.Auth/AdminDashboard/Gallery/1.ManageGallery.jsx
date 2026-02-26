import React, { useState } from "react";
import { galleryItems as initialGallery } from "./galleryData";
import AdminModal from "../_shared/1.AdminModal";
import DeleteConfirmation from "../_shared/3.DeleteConfirmation";
import GalleryHeader from "./4.GalleryHeader";
import GalleryToolbar from "./5.GalleryToolbar";
import GalleryCard from "./2.GalleryCard";
import GalleryForm from "./3.GalleryForm";

const ManageGallery = () => {
  {
    /* ─── State Management ─── */
  }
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

  {
    /* ─── Helpers & Filtering ─── */
  }
  const categories = ["All", ...new Set(initialGallery.map((i) => i.category))];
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

  {
    /* ─── Handlers ─── */
  }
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
    setItems((prev) => [
      { ...formData, id: `gal_${Date.now().toString().slice(-3)}` },
      ...prev,
    ]);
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

  return (
    <div className="w-full flex justify-center py-2 relative z-0 overflow-hidden">
      {/* ─── Background Elements ─── */}
      <div className="absolute inset-0 z-[-1] pointer-events-none">
        <div className="absolute bottom-1/4 left-1/4 w-[300px] h-[300px] bg-info/5 rounded-full blur-[80px]"></div>
      </div>

      {/* ─── Main Content ─── */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <GalleryHeader onUpload={openUpload} />
        <GalleryToolbar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          categories={categories}
          filterCategory={filterCategory}
          onFilterChange={setFilterCategory}
        />

        {/* ─── Gallery Grid ─── */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredGallery.map((item) => (
            <GalleryCard
              key={item.id}
              item={item}
              onEdit={openEdit}
              onToggleVisibility={toggleVisibility}
              onDelete={openDelete}
            />
          ))}
        </div>
        <div className="mt-8 text-center">
          <p className="text-text-muted text-sm">
            Showing {filteredGallery.length} of {items.length} gallery items
          </p>
        </div>
      </div>

      {/* ─── Modals ─── */}
      <AdminModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        title="Upload New Photo"
      >
        <GalleryForm
          formData={formData}
          setFormData={setFormData}
          onSubmit={handleUpload}
          submitLabel="Upload Photo"
        />
      </AdminModal>
      <AdminModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Edit Photo"
      >
        <GalleryForm
          formData={formData}
          setFormData={setFormData}
          onSubmit={handleEdit}
          submitLabel="Save Changes"
        />
      </AdminModal>
      <DeleteConfirmation
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDelete}
        itemName={`"${selectedItem?.title}"`}
      />
    </div>
  );
};

export default ManageGallery;
