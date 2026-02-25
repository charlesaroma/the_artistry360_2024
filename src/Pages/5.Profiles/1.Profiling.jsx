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
    <div className="w-full min-h-screen bg-black flex flex-col pt-[10vh] pb-24">
      {/* Top Header Carousel Strip */}
      <div className="w-full mb-16 px-1">
        <Slider {...sliderSettings}>
          {profileCarouselImages.map((img, idx) => (
            <div
              key={idx}
              className="outline-none h-[220px] md:h-[280px] lg:h-[320px] px-1"
            >
              <img
                src={img}
                alt={`Actor profile ${idx}`}
                className="w-full h-full object-cover rounded-sm"
              />
            </div>
          ))}
        </Slider>
      </div>

      {/* Vertical Profiles List */}
      <div className="w-full max-w-6xl mx-auto px-[5%] lg:px-0 flex flex-col gap-16 md:gap-20">
        {currentProfiles.map((profile) => (
          <div
            key={profile.id}
            className="flex flex-col md:flex-row gap-6 md:gap-12 items-center md:items-start group"
          >
            {/* Circular Headshot Container */}
            <div className="w-40 h-40 md:w-56 md:h-56 shrink-0 rounded-full overflow-hidden border-2 border-transparent group-hover:border-[#f67d12] transition-colors duration-500 shadow-xl">
              <img
                src={profile.profileImg}
                alt={profile.name}
                className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
              />
            </div>

            {/* Profile Info Container */}
            <div className="flex flex-col justify-start max-w-3xl">
              <h3 className="text-[#f2f2f2] text-xl md:text-2xl font-bold font-serif mb-4 uppercase tracking-wider group-hover:text-[#f67d12] transition-colors duration-300">
                {profile.name}
              </h3>
              <p className="text-gray-400 text-sm md:text-base leading-relaxed mb-6 font-medium text-justify">
                {profile.shortBio}
              </p>

              {/* Read More Link */}
              <div className="w-full flex justify-end">
                <NavLink
                  to={`/profile/${profile.id}`}
                  className="text-[#f67d12] font-bold text-xs md:text-sm uppercase tracking-widest hover:text-white transition-colors duration-300 flex items-center gap-2"
                >
                  READ MORE
                </NavLink>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination Controls */}
      <div className="w-full flex justify-center items-center gap-6 mt-24">
        <button
          onClick={prevPage}
          disabled={currentPage === 1}
          className={`flex items-center justify-center transition-colors ${currentPage === 1 ? "text-gray-700 cursor-not-allowed" : "text-white hover:text-[#f67d12] cursor-pointer"}`}
        >
          <Icon icon="mdi:chevron-left" className="w-10 h-10" />
        </button>

        <span className="text-white font-bold text-sm tracking-widest uppercase">
          Page {currentPage}
        </span>

        <button
          onClick={nextPage}
          disabled={currentPage === totalPages}
          className={`flex items-center justify-center transition-colors ${currentPage === totalPages ? "text-gray-700 cursor-not-allowed" : "text-white hover:text-[#f67d12] cursor-pointer"}`}
        >
          <Icon icon="mdi:chevron-right" className="w-10 h-10" />
        </button>
      </div>
    </div>
  );
};

export default Profiling;
