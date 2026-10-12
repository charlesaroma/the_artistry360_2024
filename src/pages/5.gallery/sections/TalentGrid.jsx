import { useState } from "react";
import { useGallery } from "@/store/tanstackStore/queries/site";
import Icon from "@/components/ui/Icon";
import { Expand } from "lucide-react";
import GalleryLightbox from "./GalleryLightbox";

const TalentGrid = () => {
  const { data: galleryData } = useGallery();
  const GALLERY_CATEGORIES = galleryData?.categories ?? [];
  const [activeFilter, setActiveFilter] = useState("All");
  const [openAt, setOpenAt] = useState(null); // index into the filtered photos

  // ─── Filtered Images ───
  const filteredImages =
    activeFilter === "All"
      ? (galleryData?.talentImages ?? [])
      : (galleryData?.talentImages ?? []).filter((img) => img.category === activeFilter);

  return (
    <div className="w-full pb-24 bg-surface-primary">
      {/* ─── Filter Tabs ─── */}
      <div className="shell mb-10">
        <div className="flex flex-wrap gap-2">
          {GALLERY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => { setActiveFilter(cat); setOpenAt(null); }}
              className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-200 cursor-pointer border ${
                activeFilter === cat
                  ? "bg-brand/10 text-brand border-brand/30"
                  : "bg-transparent text-text-muted border-border-default hover:text-text-primary hover:border-border-hover"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* ─── Image Grid ─── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 lg:gap-4 shell">
        {filteredImages.map((item, i) => (
          <button
            type="button"
            key={item.id}
            onClick={() => setOpenAt(i)}
            aria-label={`Open ${item.title || `${item.category} photo`}`}
            className="relative group overflow-hidden rounded-xl shadow-lg border border-border-default aspect-3/4 hover:shadow-[0_8px_30px_color-mix(in_oklab,var(--color-brand)_15%,transparent)] hover:border-brand/40 transition-all duration-500 cursor-pointer"
          >
            <img
              src={item.image}
              alt={item.title || `${item.category} photo`}
              className="w-full h-full object-cover brightness-[0.75] group-hover:brightness-100 transition-all duration-700 group-hover:scale-105"
            />
            {/* ─── Category Badge ─── */}
            <div className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-surface-primary/60 backdrop-blur-sm border border-white/10 rounded-full opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-400">
              <span className="text-text-secondary text-xs font-bold tracking-widest uppercase">
                {item.category}
              </span>
            </div>
            {/* ─── Expand Icon ─── */}
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-400">
              <div className="w-10 h-10 rounded-full bg-surface-primary/50 backdrop-blur-sm border border-white/10 flex items-center justify-center">
                <Icon
                  icon={Expand}
                  className="w-5 h-5 text-text-primary"
                />
              </div>
            </div>
          </button>
        ))}
      </div>

      {openAt !== null && <GalleryLightbox images={filteredImages} index={openAt} onIndex={setOpenAt} onClose={() => setOpenAt(null)} />}
    </div>
  );
};

export default TalentGrid;
