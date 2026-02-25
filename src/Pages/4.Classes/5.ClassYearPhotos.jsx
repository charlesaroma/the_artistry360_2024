import React from "react";
import { classesData } from "./classesData";
import { NavLink } from "react-router-dom";

const ClassYearPhotos = () => {
  return (
    <div className="w-full py-24 bg-linear-to-b from-[#111111] to-black flex flex-col px-[5%]">
      {/* Title */}
      <h2 className="text-[#f67d12] text-4xl font-serif font-bold text-center mb-20">
        Class Year Photos
      </h2>

      {/* Year Blocks */}
      <div className="flex flex-col gap-16">
        {classesData.classYears.map((yearClass, index) => {
          const isEven = index % 2 === 0;

          return (
            <div
              key={yearClass.year}
              className={`flex flex-col ${isEven ? "lg:flex-row" : "lg:flex-row-reverse"} items-center gap-8 lg:gap-12`}
            >
              {/* Image */}
              <div className="w-full lg:w-[60%] overflow-hidden rounded-sm shadow-xl">
                <img
                  src={yearClass.image}
                  alt={`${yearClass.label} ${yearClass.year}`}
                  className="w-full h-[280px] md:h-[360px] object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>

              {/* Text Card */}
              <div className="w-full lg:w-[40%] flex flex-col justify-center">
                {/* Year heading */}
                <p className="text-gray-500 text-xs uppercase tracking-widest mb-2">
                  {yearClass.label}
                </p>
                <h3 className="text-white text-5xl md:text-6xl font-serif font-bold mb-6">
                  {yearClass.year}
                </h3>

                {/* Divider */}
                <div className="w-16 h-[2px] bg-[#f67d12] mb-6"></div>

                {/* Sub label / link */}
                <NavLink
                  to="/gallery"
                  className="text-gray-400 text-sm hover:text-[#f67d12] transition-colors duration-300 inline-flex items-center gap-2 group"
                >
                  {yearClass.subLabel}
                  <span className="group-hover:translate-x-1 transition-transform duration-200">
                    →
                  </span>
                </NavLink>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ClassYearPhotos;
