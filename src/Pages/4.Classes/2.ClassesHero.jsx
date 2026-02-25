import React from "react";
import { classesData } from "./classesData";

const ClassesHero = () => {
  return (
    <div className="w-full pt-32 pb-16 px-[5%] bg-black flex flex-col">
      {/* Header Text */}
      <div className="flex flex-col mb-20 md:mb-32">
        <p className="text-[#f67d12] text-sm md:text-base font-bold tracking-widest uppercase mb-4">
          Unlocking Potential
        </p>
        <h1 className="text-[#F2F2F2] text-4xl md:text-5xl lg:text-6xl font-serif font-bold">
          Progressing from Novice to Expert
        </h1>
      </div>

      {/* Tiers Grid */}
      <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-16 md:gap-8">
        {classesData.tiers.map((tier) => (
          <div
            key={tier.id}
            className="relative flex flex-col items-center justify-center text-center group"
          >
            {/* Massive Background Number */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-[180px] md:text-[220px] lg:text-[280px] font-black text-white/5 pointer-events-none select-none z-0 transition-all duration-700 group-hover:text-white/10">
              {tier.id}
            </div>

            {/* Circular Image Container */}
            <div className="relative z-10 w-48 h-48 md:w-56 md:h-56 lg:w-64 lg:h-64 rounded-full overflow-hidden border-4 border-transparent group-hover:border-[#f67d12] transition-all duration-500 mb-6 shadow-2xl">
              <img
                src={tier.image}
                alt={tier.title}
                className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
              />
            </div>

            {/* Tier Title */}
            <h3 className="relative z-10 text-white font-bold text-xl md:text-2xl tracking-wide uppercase drop-shadow-lg">
              {tier.title}
            </h3>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ClassesHero;
