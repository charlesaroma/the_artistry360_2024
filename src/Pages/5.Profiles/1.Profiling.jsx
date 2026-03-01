// src/Pages/5.Profiles/1.Profiling.jsx
import React from "react";
import { NavLink } from "react-router-dom";
import { profilesData } from "./ProfilesData";
import { Icon } from "@iconify/react";

const Profiling = () => {
  return (
    <div className="w-full min-h-screen bg-surface-primary relative flex flex-col pt-24 pb-24 z-0 overflow-hidden">
      {/* ─── Ambient Background ─── */}
      <div className="absolute inset-0 w-full h-full z-[-1] overflow-hidden pointer-events-none">
        <img
          src="https://images.unsplash.com/photo-1514307136720-3945bd32252a?auto=format&fit=crop&q=80&w=2000"
          alt="Stage Background"
          className="w-full h-full object-cover opacity-[0.06] mix-blend-screen"
        />
        <div className="absolute inset-0 bg-linear-to-b from-surface-primary via-surface-primary/80 to-surface-secondary"></div>
      </div>

      {/* ─── Ambient Glows ─── */}
      <div className="absolute top-20 right-1/4 w-[500px] h-[500px] bg-brand/8 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-0 left-1/3 w-[400px] h-[400px] bg-brand/5 rounded-full blur-[100px] pointer-events-none"></div>

      {/* ─── Section Header ─── */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16 flex flex-col items-center text-center z-10">
        <div className="flex items-center gap-3 mb-4">
          <span className="w-8 h-px bg-brand"></span>
          <p className="text-brand text-xs font-bold tracking-widest uppercase">
            Our Roster
          </p>
          <span className="w-8 h-px bg-brand"></span>
        </div>
        <h1 className="text-text-primary text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight mb-4">
          Featured{" "}
          <span className="text-transparent bg-clip-text bg-linear-to-r from-brand to-brand-light">
            Talent
          </span>
        </h1>
        <p className="text-text-secondary max-w-xl text-sm md:text-base leading-relaxed">
          Discover the faces redefining screens. All bookings go through our
          agency exclusively.
        </p>
      </div>

      {/* ─── Responsive Portrait Card Grid ─── */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 z-10">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-5">
          {profilesData.map((profile) => (
            <NavLink
              key={profile.id}
              to={`/profile/${profile.id}`}
              className="group relative overflow-hidden rounded-2xl border border-border-default aspect-3/4 cursor-pointer hover:border-brand/40 transition-all duration-500 shadow-lg hover:shadow-[0_12px_40px_rgba(246,125,18,0.15)]"
              style={{ textDecoration: "none" }}
            >
              {/* ─── Portrait Image ─── */}
              <img
                src={profile.profileImg}
                alt={`Talent ${profile.talentId}`}
                className="w-full h-full object-cover brightness-[0.7] group-hover:brightness-90 group-hover:scale-105 transition-all duration-700"
              />

              {/* ─── Talent ID Badge (always visible) ─── */}
              <div className="absolute top-3 left-3 px-2.5 py-1 bg-surface-primary/70 backdrop-blur-sm border border-white/10 rounded-full z-20">
                <span className="text-text-secondary text-[10px] font-bold tracking-widest uppercase">
                  {profile.talentId}
                </span>
              </div>

              {/* ─── Hover Overlay ─── */}
              <div className="absolute inset-0 bg-linear-to-t from-surface-primary via-surface-primary/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-4 z-10">
                {/* Talent ID (no name — identity protected) */}
                <div className="flex items-center gap-2 mb-2 translate-y-3 group-hover:translate-y-0 transition-transform duration-500">
                  <span className="px-2.5 py-1 bg-brand/20 border border-brand/40 rounded-full text-brand text-[10px] font-bold tracking-widest uppercase">
                    {profile.talentId}
                  </span>
                </div>

                {/* Feature Tags */}
                <div className="flex flex-wrap gap-1.5 mb-3 translate-y-3 group-hover:translate-y-0 transition-transform duration-500 delay-75">
                  {profile.features.slice(0, 2).map((feat, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 bg-white/10 border border-white/10 rounded-full text-[9px] text-text-secondary font-bold uppercase tracking-wider"
                    >
                      {feat}
                    </span>
                  ))}
                </div>

                {/* View Prompt */}
                <div className="flex items-center gap-1.5 text-brand text-[10px] font-bold uppercase tracking-widest translate-y-3 group-hover:translate-y-0 transition-transform duration-500 delay-100">
                  <span>View Profile</span>
                  <Icon
                    icon="mdi:arrow-right"
                    className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-300"
                  />
                </div>
              </div>

              {/* ─── Persistent Bottom Gradient (subtle) ─── */}
              <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-surface-primary/60 to-transparent pointer-events-none z-5"></div>
            </NavLink>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Profiling;
