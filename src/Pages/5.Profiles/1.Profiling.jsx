import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import { profilesData, profileCarouselImages } from "./ProfilesData";
import { Icon } from "@iconify/react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

const Profiling = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const profilesPerPage = 5;

  // Pagination Logic
  const totalPages = Math.ceil(profilesData.length / profilesPerPage);
  const indexOfLastProfile = currentPage * profilesPerPage;
  const indexOfFirstProfile = indexOfLastProfile - profilesPerPage;
  const currentProfiles = profilesData.slice(
    indexOfFirstProfile,
    indexOfLastProfile,
  );

  const prevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };
  const nextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const sliderSettings = {
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow: 6,
    slidesToScroll: 2,
    autoplay: true,
    autoplaySpeed: 3000,
    arrows: false,
    responsive: [
      { breakpoint: 1280, settings: { slidesToShow: 5 } },
      { breakpoint: 1024, settings: { slidesToShow: 4 } },
      { breakpoint: 768, settings: { slidesToShow: 3 } },
      { breakpoint: 480, settings: { slidesToShow: 2 } },
    ],
  };

  return (
    <div className="w-full min-h-screen bg-black relative flex flex-col pt-[10vh] pb-24 z-0">
      {/* Dynamic Cinematic Background */}
      <div className="absolute inset-0 w-full h-full z-[-1] overflow-hidden pointer-events-none">
        <img
          src="https://images.unsplash.com/photo-1514307136720-3945bd32252a?auto=format&fit=crop&q=80&w=2000"
          alt="Stage Background"
          className="w-full h-full object-cover opacity-10"
        />
        <div className="absolute inset-0 bg-linear-to-b from-black via-[#0a0a0a]/90 to-black"></div>
      </div>

      {/* Top Header Carousel Strip */}
      <div className="w-full mb-12 px-1 relative z-10">
        <Slider {...sliderSettings}>
          {profileCarouselImages.map((img, idx) => (
            <div
              key={idx}
              className="outline-none h-[220px] md:h-[280px] lg:h-[320px] px-1"
            >
              <img
                src={img}
                alt={`Actor profile ${idx}`}
                className="w-full h-full object-cover rounded-sm border border-gray-900 shadow-xl opacity-80 hover:opacity-100 transition-opacity duration-300"
              />
            </div>
          ))}
        </Slider>
        {/* Carousel Bottom fade */}
        <div className="absolute bottom-0 left-0 w-full h-1/2 bg-linear-to-t from-black to-transparent pointer-events-none"></div>
      </div>

      {/* Section Title */}
      <div className="w-full max-w-6xl mx-auto px-[5%] lg:px-0 mb-12 flex flex-col items-center text-center z-10">
        <p className="text-[#f67d12] text-xs font-bold tracking-widest uppercase mb-2">
          Our Roster
        </p>
        <h1 className="text-white text-4xl md:text-5xl font-serif font-bold tracking-wide">
          Featured{" "}
          <span className="text-transparent bg-clip-text bg-linear-to-r from-[#f67d12] to-yellow-500">
            Talent
          </span>
        </h1>
      </div>

      {/* Vertical Profiles List */}
      <div className="w-full max-w-6xl mx-auto px-[5%] lg:px-0 flex flex-col gap-10 z-10">
        {currentProfiles.map((profile) => (
          <div
            key={profile.id}
            className="flex flex-col md:flex-row gap-6 md:gap-10 items-center md:items-start group bg-[#111111]/60 backdrop-blur-xl border border-white/10 p-6 md:p-10 rounded-[2.5rem] shadow-[0_8px_30px_rgba(0,0,0,0.5)] hover:bg-[#151515]/80 hover:border-[#f67d12]/40 hover:-translate-y-1 transition-all duration-500"
          >
            {/* Circular Headshot Container */}
            <div className="relative shrink-0">
              <div className="absolute inset-0 bg-[#f67d12] rounded-full blur-xl opacity-0 group-hover:opacity-30 transition-opacity duration-500"></div>
              <div className="relative w-40 h-40 md:w-52 md:h-52 rounded-full overflow-hidden border-2 border-gray-800 group-hover:border-[#f67d12] transition-colors duration-500 shadow-2xl z-10">
                <img
                  src={profile.profileImg}
                  alt={profile.name}
                  className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                />
              </div>
            </div>

            {/* Profile Info Container */}
            <div className="flex flex-col justify-start max-w-3xl flex-1 pt-2">
              <h3 className="text-white text-2xl md:text-3xl font-bold font-serif mb-4 uppercase tracking-wider group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-linear-to-r group-hover:from-white group-hover:to-[#f67d12] transition-colors duration-300">
                {profile.name}
              </h3>
              <p className="text-gray-400 text-sm md:text-base leading-relaxed mb-8 text-left md:text-justify font-normal tracking-wide">
                {profile.shortBio}
              </p>

              {/* Feature Tags & Read More */}
              <div className="w-full flex flex-col md:flex-row justify-between items-center md:items-end gap-6 mt-auto">
                <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                  {profile.features.slice(0, 3).map((feat, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs text-gray-400 font-bold uppercase tracking-wider"
                    >
                      {feat}
                    </span>
                  ))}
                </div>
                <NavLink
                  to={`/profile/${profile.id}`}
                  className="px-8 py-3 bg-[#f67d12]/10 text-[#f67d12] border border-[#f67d12]/30 rounded-full font-bold text-xs tracking-widest uppercase hover:bg-[#f67d12] hover:text-black hover:shadow-[0_0_20px_rgba(246,125,18,0.5)] transition-all duration-300 flex items-center gap-2"
                >
                  <span>View Profile</span>
                  <Icon icon="mdi:arrow-right" className="w-4 h-4" />
                </NavLink>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination Controls */}
      <div className="w-full flex justify-center items-center gap-8 mt-20 z-10">
        <button
          onClick={prevPage}
          disabled={currentPage === 1}
          className={`flex items-center justify-center w-12 h-12 rounded-full border transition-all duration-300 ${currentPage === 1 ? "border-gray-800 text-gray-700 cursor-not-allowed bg-transparent" : "border-white/20 text-white hover:border-[#f67d12] hover:text-[#f67d12] hover:bg-[#f67d12]/10 cursor-pointer"}`}
        >
          <Icon icon="mdi:chevron-left" className="w-6 h-6" />
        </button>

        <div className="bg-white/5 border border-white/10 px-6 py-2 rounded-full shadow-lg">
          <span className="text-white font-bold text-sm tracking-widest uppercase">
            Page {currentPage} <span className="text-gray-500 mx-1">/</span>{" "}
            {totalPages}
          </span>
        </div>

        <button
          onClick={nextPage}
          disabled={currentPage === totalPages}
          className={`flex items-center justify-center w-12 h-12 rounded-full border transition-all duration-300 ${currentPage === totalPages ? "border-gray-800 text-gray-700 cursor-not-allowed bg-transparent" : "border-white/20 text-white hover:border-[#f67d12] hover:text-[#f67d12] hover:bg-[#f67d12]/10 cursor-pointer"}`}
        >
          <Icon icon="mdi:chevron-right" className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

export default Profiling;
