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
    <div className="w-full min-h-screen bg-black flex flex-col font-sans pt-[12vh] pb-24">
      {/* Top Hero Section */}
      <div className="w-full flex flex-col lg:flex-row gap-6 px-[5%] mb-20 lg:h-[600px] items-stretch">
        {/* Left Side: 2 smaller images stacked/grid */}
        <div className="w-full lg:w-[30%] flex flex-row lg:flex-col gap-4">
          <div className="w-1/2 lg:w-full flex-1 overflow-hidden bg-gray-900 rounded-sm">
            {/* Fallback to profile image if specific secondary images don't exist */}
            <img
              src={profile.profileImg}
              alt="Actor secondary"
              className="w-full h-full object-cover opacity-80"
            />
          </div>
          <div className="w-1/2 lg:w-full flex-1 overflow-hidden bg-gray-900 rounded-sm">
            <img
              src={profile.profileImg}
              alt="Actor action"
              className="w-full h-full object-cover opacity-60 grayscale"
            />
          </div>
        </div>

        {/* Center: Large Profile Image */}
        <div className="w-full lg:w-[40%] flex-1 relative overflow-hidden rounded-md shadow-2xl group">
          <img
            src={profile.headerImage}
            alt={profile.name}
            className="w-full h-full object-cover transform transition-transform duration-[1.5s] group-hover:scale-105"
          />
          {/* Subtle bottom gradient to ensure text readability if overlaid */}
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-black/60 to-transparent"></div>
        </div>

        {/* Right Side: Info Panel */}
        <div className="w-full lg:w-[30%] flex flex-col justify-center px-4 md:px-8 py-8 lg:py-0 border-l lg:border-gray-800">
          <h2 className="text-white text-4xl lg:text-5xl font-serif font-bold mb-6 tracking-wide">
            {profile.name.split(" ").map((word, i) => (
              <span key={i} className="block">
                {word}
              </span>
            ))}
          </h2>

          <div className="w-16 h-[1px] bg-[#f67d12] mb-8"></div>

          {/* Feature/Skill List */}
          <ul className="flex flex-col gap-3">
            {profile.features.map((feature, index) => (
              <li key={index} className="flex items-center gap-4 text-gray-300">
                <Icon
                  icon="mdi:record-circle-outline"
                  className="w-3 h-3 text-gray-500"
                />
                <span className="text-sm font-medium tracking-wide">
                  {feature}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Features Separator Headers */}
      {profile.projects && profile.projects.length > 0 && (
        <div className="w-full flex flex-col items-center justify-center text-center px-[5%] mb-20">
          <h3 className="text-white text-3xl font-serif font-bold uppercase tracking-widest mb-3">
            FEATURES
          </h3>
          <p className="text-[#f67d12] text-xs font-bold uppercase tracking-widest">
            Curated projects featuring my talent
          </p>
        </div>
      )}

      {/* Projects Timeline Output */}
      <div className="flex flex-col gap-32 px-[5%]">
        {profile.projects &&
          profile.projects.map((project, index) => {
            const isEven = index % 2 === 0;

            return (
              <div
                key={project.id}
                className={`flex flex-col ${isEven ? "lg:flex-row" : "lg:flex-row-reverse"} items-center relative group gap-0`}
              >
                {/* Project Image Panel */}
                <div className="w-full lg:w-[65%] overflow-hidden rounded-sm shadow-2xl z-0">
                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-[350px] md:h-[500px] object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>

                {/* Offset Text Card */}
                <div
                  className={`w-[90%] md:w-[70%] lg:w-[45%] z-10 -mt-16 lg:mt-0 ${isEven ? "lg:-ml-32" : "lg:-mr-32"}`}
                >
                  <div className="bg-[#151515]/95 backdrop-blur-md border border-gray-800 p-10 md:p-14 shadow-2xl hover:border-gray-600 transition-colors duration-500">
                    <h3 className="text-white text-3xl md:text-4xl font-serif font-bold mb-4">
                      {project.title}
                    </h3>
                    <div className="w-16 h-[2px] bg-gray-500 mb-6"></div>

                    <p className="text-gray-400 text-sm leading-relaxed mb-10">
                      {project.description}
                    </p>

                    <button className="flex items-center justify-center border border-gray-600 px-6 py-2 text-gray-300 font-bold text-xs tracking-widest uppercase hover:text-[#f67d12] hover:border-[#f67d12] transition-colors duration-300">
                      PLAY
                    </button>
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
