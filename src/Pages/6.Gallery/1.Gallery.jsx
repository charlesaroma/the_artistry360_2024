// src/Pages/6.Gallery/1.Gallery.jsx
import React from "react";
import AlumniSlider from "./2.AlumniSlider";
import TalentGrid from "./3.TalentGrid";

const Gallery = () => {
  return (
    <div className="w-full min-h-screen bg-surface-primary flex flex-col pt-24 pb-0 relative overflow-hidden">
      {/* ─── Ambient Glow Effects ─── */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-brand/5 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-1/3 right-0 w-[400px] h-[400px] bg-brand/3 rounded-full blur-[100px] pointer-events-none"></div>

      {/* ─── Alumni Section Header ─── */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 relative z-10">
        <div className="flex items-center gap-3 mb-3">
          <span className="w-8 h-px bg-brand"></span>
          <p className="text-brand text-xs font-bold tracking-widest uppercase">
            Meet Our Alumni
          </p>
        </div>
        <h2 className="text-text-primary text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight">
          Alumni
        </h2>
        <p className="text-text-secondary text-sm mt-2 max-w-lg">
          Graduates who have gone on to shape the Ugandan entertainment
          industry.
        </p>
      </div>

      {/* ─── Alumni Slider ─── */}
      <div className="relative z-10">
        <AlumniSlider />
      </div>

      {/* ─── Talent Gallery Section Header ─── */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-28 mb-8 relative z-10">
        <div className="flex items-center gap-3 mb-3">
          <span className="w-8 h-px bg-brand"></span>
          <p className="text-brand text-xs font-bold tracking-widest uppercase">
            The Agency
          </p>
        </div>
        <h2 className="text-text-primary text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight">
          Talent{" "}
          <span className="text-transparent bg-clip-text bg-linear-to-r from-brand to-brand-light">
            Gallery
          </span>
        </h2>
        <p className="text-text-secondary text-sm mt-2 max-w-lg">
          Browse our curated photo collection from sets, events, and studio
          sessions.
        </p>
      </div>

      {/* ─── Talent Grid with Filters and Lightbox ─── */}
      <div className="relative z-10">
        <TalentGrid />
      </div>
    </div>
  );
};

export default Gallery;
