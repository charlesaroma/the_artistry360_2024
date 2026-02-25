import React from "react";
import { galleryData } from "./GalleryData";

const TalentGrid = () => {
  return (
    <div className="w-full pb-24 bg-black px-[5%]">
      {/* 
        Creating an actual grid for talent gallery.
        According to mockup, it's a tight grid or single line of portraits.
        We'll use an auto-fill grid to respond to available space smartly.
       */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2">
        {galleryData.talentImages.map((item) => (
          <div
            key={item.id}
            className="relative group overflow-hidden w-full aspect-[3/4]"
          >
            <img
              src={item.image}
              alt={item.name}
              className="w-full h-full object-cover brightness-75 group-hover:brightness-100 transition-all duration-500 group-hover:scale-105"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default TalentGrid;
