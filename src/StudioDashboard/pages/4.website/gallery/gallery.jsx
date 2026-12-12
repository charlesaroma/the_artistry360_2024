/* Studio Gallery */
import { useState } from "react";
import { useCollection, galleryResource } from "@/store/tanstackStore/queries/admin";
import Modal from "@/components/ui/Modal";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import GalleryHeader from "@/StudioDashboard/pages/4.website/gallery/sections/GalleryHeader";
import GalleryToolbar from "@/StudioDashboard/pages/4.website/gallery/sections/GalleryToolbar";
import GalleryCard from "@/StudioDashboard/pages/4.website/gallery/sections/GalleryCard";
import GalleryForm from "@/StudioDashboard/pages/4.website/gallery/sections/GalleryForm";
import GalleryBulkUpload from "@/StudioDashboard/pages/4.website/gallery/sections/GalleryBulkUpload";

const StudioGallery = () => {
  {/* State */}
  const gallery = useCollection(galleryResource);
  const items = gallery.items;
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isBulkOpen, setIsBulkOpen] = useState(false);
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
    /* Helpers & Filtering */
  }
  const categories = ["All", ...new Set(items.map((i) => i.category))];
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
    /* Handlers */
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

  // One save at a time: a second click or Enter while one is running is ignored. A failed save keeps the form
  // open with what was typed (the error toast comes from the query client).
  const handleUpload = async (e) => {
    e.preventDefault();
    if (gallery.isSaving) return;
    try {
      await gallery.create(formData);
    } catch {
      return;
    }
    setIsUploadOpen(false);
    resetForm();
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    if (gallery.isSaving) return;
    try {
      await gallery.update(selectedItem.id, formData);
    } catch {
      return;
    }
    setIsEditOpen(false);
    resetForm();
  };

  const handleDelete = async () => {
    await gallery.remove(selectedItem.id);
    setIsDeleteOpen(false);
    setSelectedItem(null);
  };

  const toggleVisibility = (id) => {
    const item = items.find((i) => i.id === id);
    if (!item || gallery.isSaving) return;
    gallery.update(id, { status: item.status === "Visible" ? "Hidden" : "Visible" });
  };

  return (
    <div className="w-full flex justify-center py-2 relative z-0 overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 z-[-1] pointer-events-none">
        <div className="absolute bottom-1/4 left-1/4 w-[300px] h-[300px] bg-info/5 rounded-full blur-[80px]"></div>
      </div>

      {/* Main Content */}
      <div className="w-full max-w-7xl mx-auto">
        <GalleryHeader onUpload={openUpload} onBulk={() => setIsBulkOpen(true)} />
        <GalleryToolbar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          categories={categories}
          filterCategory={filterCategory}
          onFilterChange={setFilterCategory}
        />

        {/* Gallery Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredGallery.map((item) => (
            <GalleryCard
              key={item.id}
              item={item}
              onEdit={openEdit}
              onToggleVisibility={toggleVisibility}
              busy={gallery.isSaving}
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

      {/* Modals */}
      <Modal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        title="Upload New Photo"
        dismissable={!gallery.isSaving}
      >
        <GalleryForm
          formData={formData}
          setFormData={setFormData}
          onSubmit={handleUpload}
          submitLabel="Upload Photo"
          saving={gallery.isSaving}
        />
      </Modal>
      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Edit Photo"
        dismissable={!gallery.isSaving}
      >
        <GalleryForm
          formData={formData}
          setFormData={setFormData}
          onSubmit={handleEdit}
          submitLabel="Save Changes"
          saving={gallery.isSaving}
        />
      </Modal>
      <GalleryBulkUpload isOpen={isBulkOpen} onClose={() => setIsBulkOpen(false)} />
      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDelete}
        loading={gallery.isRemoving}
        itemName={`"${selectedItem?.title}"`}
      />
    </div>
  );
};

export default StudioGallery;
