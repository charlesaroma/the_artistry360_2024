import React, { useState } from "react";
import { newsEventsData as initialNews } from "./newsData";
import AdminModal from "../_shared/AdminModal";
import DeleteConfirmation from "../_shared/DeleteConfirmation";
import NewsHeader from "./NewsHeader";
import NewsToolbar from "./NewsToolbar";
import ArticleCard from "./ArticleCard";
import ArticleForm from "./ArticleForm";

const ManageNews = () => {
  {
    /* ─── State Management ─── */
  }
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

  {
    /* ─── Helpers & Filtering ─── */
  }
  const categories = ["All", "Event", "Announcement", "Blog", "News"];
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

  {
    /* ─── Handlers ─── */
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
  const openDelete = (a) => {
    setSelectedArticle(a);
    setIsDeleteOpen(true);
  };

  const handleAdd = (e) => {
    e.preventDefault();
    setArticles((prev) => [
      {
        ...formData,
        id: `news_${Date.now().toString().slice(-3)}`,
        date: formData.date || new Date().toISOString().split("T")[0],
      },
      ...prev,
    ]);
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

  return (
    <div className="w-full flex justify-center py-2 relative z-0 overflow-hidden">
      {/* ─── Background Elements ─── */}
      <div className="absolute inset-0 z-[-1] pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-[300px] h-[300px] bg-brand/5 rounded-full blur-[80px]"></div>
      </div>

      {/* ─── Main Content ─── */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <NewsHeader onNewArticle={openAdd} />
        <NewsToolbar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          categories={categories}
          filterCategory={filterCategory}
          onFilterChange={setFilterCategory}
        />

        {/* ─── Articles Grid ─── */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredNews.map((article) => (
            <ArticleCard
              key={article.id}
              article={article}
              onEdit={openEdit}
              onDelete={openDelete}
            />
          ))}
        </div>
      </div>

      {/* ─── Modals ─── */}
      <AdminModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Create New Article"
      >
        <ArticleForm
          formData={formData}
          setFormData={setFormData}
          onSubmit={handleAdd}
          submitLabel="Publish Article"
        />
      </AdminModal>
      <AdminModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Edit Article"
      >
        <ArticleForm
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
        itemName={`"${selectedArticle?.title}"`}
      />
    </div>
  );
};

export default ManageNews;
