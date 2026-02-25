import React from "react";
import { classesData } from "./classesData";

const ClassesHero = () => {
  return (
    <div className="w-full h-screen px-[5%] bg-black flex flex-col justify-center pt-[10vh]">
      {/* Header Text */}
      <div className="flex flex-col mb-10 md:mb-14">
        <p className="text-[#f67d12] text-xs font-bold tracking-widest uppercase mb-3">
          Unlocking Potential
        </p>
        <h1 className="text-[#F2F2F2] text-2xl md:text-3xl lg:text-5xl font-serif font-bold">
          Progressing from Novice to Expert
        </h1>
      </div>

      {/* Tiers Grid */}
      <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-6">
        {classesData.tiers.map((tier) => (
          <div
            key={tier.id}
            className="relative flex flex-col items-center justify-center text-center group"
          >
            {/* Massive Background Number */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-[150px] md:text-[190px] lg:text-[230px] font-black tracking-[0.2em] text-white/10 pointer-events-none select-none z-0 transition-all duration-700 group-hover:text-white/20">
              {tier.id}
            </div>

            {/* Circular Image Container */}
            <div className="relative z-10 w-32 h-32 md:w-32 md:h-32 lg:w-36 lg:h-36 rounded-full overflow-hidden border-4 border-transparent group-hover:border-[#f67d12] transition-all duration-500 mb-4 shadow-2xl">
              <img
                src={tier.image}
                alt={tier.title}
                className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
              />
            </div>

            {/* Tier Title */}
            <h3 className="relative z-10 text-white font-bold text-base md:text-lg lg:text-xl tracking-[0.15em] uppercase drop-shadow-lg">
              {tier.title}
            </h3>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ClassesHero;
