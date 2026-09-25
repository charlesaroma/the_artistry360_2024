import { useState } from "react";
import ReactDOM from "react-dom";
import { useGallery } from "@/hooks/useSiteData";
import Icon from "@/components/ui/Icon";
import { Expand, X } from "lucide-react";

const TalentGrid = () => {
  const { data: galleryData } = useGallery();
  const GALLERY_CATEGORIES = galleryData?.categories ?? [];
  const [activeFilter, setActiveFilter] = useState("All");
  const [lightboxImage, setLightboxImage] = useState(null);

  // ─── Filtered Images ───
  const filteredImages =
    activeFilter === "All"
      ? (galleryData?.talentImages ?? [])
      : (galleryData?.talentImages ?? []).filter((img) => img.category === activeFilter);

  return (
    <div className="w-full pb-24 bg-surface-primary">
      {/* ─── Filter Tabs ─── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10">
        <div className="flex flex-wrap gap-2">
          {GALLERY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveFilter(cat)}
              className={`px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-widest transition-all duration-200 cursor-pointer border ${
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
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 lg:gap-4 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        {filteredImages.map((item) => (
          <div
            key={item.id}
            onClick={() => setLightboxImage(item.image)}
            className="relative group overflow-hidden rounded-xl shadow-lg border border-border-default aspect-3/4 hover:shadow-[0_8px_30px_color-mix(in_oklab,var(--color-brand)_15%,transparent)] hover:border-brand/40 transition-all duration-500 cursor-pointer"
          >
            <img
              src={item.image}
              alt={`Gallery image ${item.id}`}
              className="w-full h-full object-cover brightness-[0.75] group-hover:brightness-100 transition-all duration-700 group-hover:scale-105"
            />
            {/* ─── Category Badge ─── */}
            <div className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-surface-primary/60 backdrop-blur-sm border border-white/10 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-400">
              <span className="text-text-secondary text-[9px] font-bold tracking-widest uppercase">
                {item.category}
              </span>
            </div>
            {/* ─── Expand Icon ─── */}
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-400">
              <div className="w-10 h-10 rounded-full bg-surface-primary/50 backdrop-blur-sm border border-white/10 flex items-center justify-center">
                <Icon
                  icon={Expand}
                  className="w-5 h-5 text-text-primary"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ─── Lightbox Modal (Portal to escape stacking context) ─── */}
      {lightboxImage &&
        ReactDOM.createPortal(
          <div
            className="fixed inset-0 z-9999 bg-surface-primary/95 backdrop-blur-xl flex items-center justify-center p-4"
            onClick={() => setLightboxImage(null)}
          >
            {/* Close Button */}
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute top-6 right-6 w-12 h-12 rounded-full bg-surface-card/80 border border-border-default flex items-center justify-center hover:bg-brand hover:border-brand hover:text-surface-primary text-text-primary transition-all duration-200 cursor-pointer z-10 shadow-lg"
              aria-label="Close lightbox"
            >
              <Icon icon={X} className="w-6 h-6" />
            </button>

            {/* Lightbox Image */}
            <img
              src={lightboxImage}
              alt="Gallery fullscreen"
              className="max-w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl border border-border-default"
              onClick={(e) => e.stopPropagation()}
            />
          </div>,
          document.body,
        )}
    </div>
  );
};

export default TalentGrid;
