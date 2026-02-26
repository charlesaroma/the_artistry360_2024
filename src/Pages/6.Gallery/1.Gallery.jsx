import React from "react";
import AlumniSlider from "./AlumniSlider";
import TalentGrid from "./TalentGrid";

const Gallery = () => {
  return (
    <div className="w-full min-h-screen bg-surface-primary flex flex-col pt-[12vh] pb-24 relative overflow-hidden">
      {/* ─── Background Accent ─── */}
      <div className="absolute top-0 left-0 w-[400px] h-[400px] bg-brand/5 rounded-full blur-[100px] pointer-events-none"></div>

      {/* ─── Alumni Section Header ─── */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10 relative z-10">
        <div className="flex items-center gap-3 mb-3">
          <span className="w-8 h-px bg-brand"></span>
          <p className="text-brand text-xs font-bold tracking-widest uppercase">
            Meet Our Alumni
          </p>
        </div>
        <h2 className="text-text-primary text-4xl md:text-5xl font-extrabold tracking-tight">
          Alumni
        </h2>
      </div>

      <div className="relative z-10">
        <AlumniSlider />
      </div>

      {/* ─── Talent Gallery Section Header ─── */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-32 mb-10 relative z-10">
        <div className="flex items-center gap-3 mb-3">
          <span className="w-8 h-px bg-brand"></span>
          <p className="text-brand text-xs font-bold tracking-widest uppercase">
            Meet Our Actors
          </p>
        </div>
        <h2 className="text-text-primary text-4xl md:text-5xl font-extrabold tracking-tight">
          Talent{" "}
          <span className="text-transparent bg-clip-text bg-linear-to-r from-brand to-brand-light">
            Gallery
          </span>
        </h2>
      </div>

      <div className="relative z-10">
        <TalentGrid />
      </div>
    </div>
  );
};

export default Gallery;
