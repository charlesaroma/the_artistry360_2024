import React from "react";
import { galleryData } from "./GalleryData";

const TalentGrid = () => {
  return (
    <div className="w-full pb-24 bg-surface-primary">
      {/* ─── Grid Auto-Fill  ─── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 lg:gap-4 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        {galleryData.talentImages.map((item) => (
          <div
            key={item.id}
            className="relative group overflow-hidden rounded-xl shadow-lg border border-border-subtle aspect-3/4 hover:shadow-[0_0_20px_rgba(246,125,18,0.2)] hover:border-brand/40 transition-all duration-300 cursor-pointer"
          >
            <img
              src={item.image}
              alt={item.name}
              className="w-full h-full object-cover brightness-75 group-hover:brightness-100 transition-all duration-700 group-hover:scale-105"
            />
            {/* Overlay Name Tag */}
            <div className="absolute inset-0 bg-linear-to-t from-surface-primary/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-4">
              <span className="text-text-primary font-bold text-sm tracking-widest uppercase translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
                {item.name || "Talent"}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TalentGrid;
