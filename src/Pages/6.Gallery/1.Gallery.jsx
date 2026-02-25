import React from "react";
import AlumniSlider from "./AlumniSlider";
import TalentGrid from "./TalentGrid";

const Gallery = () => {
  return (
    <div className="w-full min-h-screen bg-black flex flex-col font-sans pt-[12vh]">
      {/* Alumni Section Header */}
      <div className="w-full px-[5%] mb-6">
        <h2 className="text-[#f67d12] text-4xl md:text-5xl font-serif font-bold mb-2">
          Alumni
        </h2>
        <p className="text-white text-xs font-bold tracking-widest uppercase">
          MEET OUR ALUMNI
        </p>
      </div>

      <AlumniSlider />

      {/* Talent Gallery Section Header */}
      <div className="w-full px-[5%] mt-20 mb-6">
        <h2 className="text-[#f67d12] text-3xl md:text-4xl lg:text-5xl font-serif font-bold mb-2">
          Talent Gallery
        </h2>
        <p className="text-white text-xs font-bold tracking-widest uppercase mb-4">
          MEET OUR ACTORS
        </p>
      </div>

      <TalentGrid />
    </div>
  );
};

export default Gallery;
