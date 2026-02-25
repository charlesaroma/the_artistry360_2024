import React from "react";
import { classesData } from "./classesData";
import { NavLink } from "react-router-dom";

const ClassYearPhotos = () => {
  return (
    <div className="w-full py-24 bg-gradient-to-b from-[#1a1a1a] to-black flex flex-col">
      {/* Title */}
      <h2 className="text-[#f67d12] text-4xl font-serif font-bold text-center mb-24 drop-shadow-md">
        Class Year Photos
      </h2>

      {/* Alternating Year Blocks */}
      <div className="flex flex-col gap-12 lg:gap-0 lg:space-y-[-2rem]">
        {classesData.classYears.map((yearClass, index) => {
          // Determine if this block should align Left or Right
          const isEven = index % 2 === 0;

          return (
            <div
              key={yearClass.year}
              className={`relative w-full h-[300px] md:h-[400px] lg:h-[500px] flex items-center ${isEven ? "justify-start" : "justify-end"} group`}
            >
              {/* Background Full Width Image */}
              <div className="absolute inset-0 w-full h-full overflow-hidden">
                <img
                  src={yearClass.image}
                  alt={`${yearClass.label} ${yearClass.year}`}
                  className="w-full h-full object-cover opacity-20 group-hover:opacity-40 transition-opacity duration-700"
                />
                <div className="absolute inset-0 bg-black/60 group-hover:bg-black/40 transition-colors duration-700"></div>
              </div>

              {/* Text Card Box */}
              <div
                className={`relative z-10 bg-[#1a1a1a]/90 backdrop-blur-sm border border-gray-800 p-8 md:p-12 lg:px-16 lg:py-16 mx-[5%] lg:mx-[15%] flex flex-col justify-center min-w-[280px] hover:border-[#f67d12]/50 transition-colors duration-500 shadow-2xl`}
              >
                <h3 className="text-xl md:text-2xl text-white font-serif font-bold mb-1">
                  {yearClass.label}
                </h3>
                <h4 className="text-3xl md:text-4xl lg:text-5xl text-white font-serif font-bold mb-6">
                  {yearClass.year}
                </h4>

                {/* Visual Separator styling */}
                <div className="w-full h-[1px] bg-gray-600 relative mb-6">
                  <div
                    className={`absolute top-0 w-1/2 h-[2px] bg-[#f2f2f2] ${isEven ? "left-0 -ml-12" : "right-0 -mr-12"} transition-all duration-500 group-hover:w-full group-hover:ml-0 group-hover:mr-0 group-hover:bg-[#f67d12]`}
                  ></div>
                </div>

                <NavLink
                  to="/gallery"
                  className="text-gray-400 text-sm hover:text-[#f67d12] transition-colors duration-300"
                >
                  {yearClass.subLabel}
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
