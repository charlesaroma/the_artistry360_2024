import React from "react";
import { useParams, Navigate, NavLink } from "react-router-dom";
import { profilesData } from "./ProfilesData";
import { Icon } from "@iconify/react";

const ProfileDetail = () => {
  const { id } = useParams();

  // Find the matching actor profile from the data array
  const profile = profilesData.find((p) => p.id === id);

  // If ID is invalid, fallback to the profiles list
  if (!profile) {
    return <Navigate to="/profile" replace />;
  }

  return (
    <div className="w-full min-h-screen bg-black relative flex flex-col font-sans pt-[12vh] pb-24 z-0">
      {/* Dynamic Blurred Background using the actor's hero image */}
      <div className="absolute inset-0 w-full h-[800px] z-[-1] overflow-hidden pointer-events-none">
        <img
          src={profile.headerImage}
          alt="Actor Background"
          className="w-full h-full object-cover opacity-20 blur-2xl transform scale-110"
        />
        <div className="absolute inset-0 bg-linear-to-b from-black/50 via-[#0a0a0a]/90 to-black"></div>
      </div>

      {/* Top Hero Section */}
      <div className="w-full flex flex-col lg:flex-row gap-8 px-[5%] mb-24 lg:h-[600px] items-stretch z-10">
        {/* Left Side: 2 smaller images stacked/grid */}
        <div className="w-full lg:w-[25%] flex flex-row lg:flex-col gap-6">
          <div className="w-1/2 lg:w-full flex-1 overflow-hidden bg-gray-900 rounded-3xl shadow-xl">
            {/* Fallback to profile image if specific secondary images don't exist */}
            <img
              src={profile.profileImg}
              alt="Actor secondary"
              className="w-full h-full object-cover opacity-90 hover:scale-105 transition-transform duration-700"
            />
          </div>
          <div className="w-1/2 lg:w-full flex-1 overflow-hidden bg-gray-900 rounded-3xl shadow-xl">
            <img
              src={profile.profileImg}
              alt="Actor action"
              className="w-full h-full object-cover opacity-70 grayscale hover:grayscale-0 hover:scale-105 transition-all duration-700"
            />
          </div>
        </div>

        {/* Center: Large Profile Image */}
        <div className="w-full lg:w-[45%] flex-1 relative overflow-hidden rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] group border border-white/5">
          <img
            src={profile.headerImage}
            alt={profile.name}
            className="w-full h-full object-cover transform transition-transform duration-[2s] group-hover:scale-105"
          />
          {/* Subtle bottom gradient to ensure text readability if overlaid */}
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/80 via-black/30 to-transparent"></div>
        </div>

        {/* Right Side: Info Panel (Glassmorphic) */}
        <div className="w-full lg:w-[30%] flex flex-col justify-center bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 lg:p-10 shadow-2xl">
          <NavLink
            to="/profile"
            className="flex items-center gap-2 text-gray-400 hover:text-[#f67d12] text-xs font-bold uppercase tracking-widest mb-6 transition-colors w-fit"
          >
            <Icon icon="mdi:arrow-left" className="w-4 h-4" />
            <span>Back to Roster</span>
          </NavLink>

          <h2 className="text-white text-4xl lg:text-5xl font-serif font-bold mb-6 tracking-wide drop-shadow-lg">
            {profile.name.split(" ").map((word, i) => (
              <span key={i} className="block">
                {word}
              </span>
            ))}
          </h2>

          <div className="flex gap-2 items-center mb-8">
            <div className="w-16 h-[2px] bg-linear-to-r from-[#f67d12] to-yellow-500"></div>
            <div className="w-3 h-3 rounded-full bg-[#f67d12]/30 border border-[#f67d12]"></div>
          </div>

          <p className="text-gray-400 text-sm leading-relaxed mb-8 font-medium">
            {profile.shortBio.substring(0, 150)}...
          </p>

          {/* Feature/Skill List */}
          <div className="flex flex-col gap-4">
            <h4 className="text-white text-xs font-bold tracking-widest uppercase">
              Expertise
            </h4>
            <ul className="flex flex-col gap-3">
              {profile.features.map((feature, index) => (
                <li
                  key={index}
                  className="flex items-center gap-4 text-gray-300 group"
                >
                  <div className="w-8 h-8 rounded-full bg-black/40 border border-gray-700 flex items-center justify-center group-hover:bg-[#f67d12]/20 group-hover:border-[#f67d12]/50 transition-colors">
                    <Icon
                      icon="mdi:star-four-points-outline"
                      className="w-4 h-4 text-[#f67d12]"
                    />
                  </div>
                  <span className="text-sm font-bold tracking-wide group-hover:text-white transition-colors">
                    {feature}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Features Separator Headers */}
      {profile.projects && profile.projects.length > 0 && (
        <div className="w-full flex flex-col items-center justify-center text-center px-[5%] mb-20 z-10">
          <p className="text-[#f67d12] text-xs font-bold uppercase tracking-widest mb-2">
            Curated Portfolio
          </p>
          <h3 className="text-white text-4xl font-serif font-bold uppercase tracking-wide">
            Featured{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-[#f67d12] to-yellow-500">
              Works
            </span>
          </h3>
          <div className="mt-4 w-24 h-px bg-linear-to-r from-transparent via-gray-600 to-transparent"></div>
        </div>
      )}

      {/* Projects Timeline Output */}
      <div className="flex flex-col gap-24 lg:gap-32 px-[5%] z-10">
        {profile.projects &&
          profile.projects.map((project, index) => {
            const isEven = index % 2 === 0;

            return (
              <div
                key={project.id}
                className={`flex flex-col ${isEven ? "lg:flex-row" : "lg:flex-row-reverse"} items-center relative group gap-0`}
              >
                {/* Project Image Panel */}
                <div className="w-full lg:w-[65%] overflow-hidden rounded-3xl shadow-[0_15px_40px_rgba(0,0,0,0.6)] z-0 border border-white/5 relative">
                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-[350px] md:h-[500px] object-cover group-hover:scale-105 transition-transform duration-[1.5s]"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-700"></div>
                </div>

                {/* Offset Text Card (Glassmorphic) */}
                <div
                  className={`w-[95%] md:w-[75%] lg:w-[45%] z-10 -mt-20 lg:mt-0 ${isEven ? "lg:-ml-24" : "lg:-mr-24"}`}
                >
                  <div className="bg-[#111111]/80 backdrop-blur-2xl border border-white/10 p-8 md:p-14 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)] hover:border-[#f67d12]/40 hover:-translate-y-2 transition-all duration-500 relative overflow-hidden">
                    {/* Glowing Accents */}
                    <div
                      className={`absolute top-0 w-32 h-32 bg-[#f67d12] rounded-full mix-blend-screen filter blur-[80px] opacity-10 ${isEven ? "-left-16" : "-right-16"}`}
                    ></div>

                    <div className="relative z-10">
                      <h3 className="text-white text-3xl md:text-4xl font-serif font-bold mb-4 drop-shadow-md">
                        {project.title}
                      </h3>
                      <div className="w-12 h-[2px] bg-linear-to-r from-[#f67d12] to-transparent mb-6"></div>

                      <p className="text-gray-300 text-sm md:text-base leading-relaxed mb-10 font-normal">
                        {project.description}
                      </p>

                      <button className="flex items-center justify-center gap-3 bg-white/5 backdrop-blur-sm border border-white/20 px-8 py-3 rounded-full text-white font-bold text-xs tracking-widest uppercase hover:bg-[#f67d12] hover:text-black hover:border-[#f67d12] hover:shadow-[0_0_20px_rgba(246,125,18,0.4)] transition-all duration-300">
                        <Icon
                          icon="mdi:play-circle-outline"
                          className="w-5 h-5"
                        />
                        <span>Play Reel</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
};

export default ProfileDetail;
