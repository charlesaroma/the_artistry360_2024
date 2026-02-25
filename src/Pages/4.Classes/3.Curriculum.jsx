import React from "react";
import { classesData } from "./classesData";
import { Icon } from "@iconify/react";

const Curriculum = () => {
  return (
    <div className="w-full bg-[#1a1a1a] flex flex-col lg:flex-row relative z-10 overflow-hidden">
      {/* Left Text Block */}
      <div className="w-full lg:w-[35%] p-10 md:p-16 lg:p-24 flex flex-col justify-center">
        <h2 className="text-[#f67d12] text-4xl md:text-5xl font-serif font-bold mb-8 uppercase leading-tight">
          CLASSES
        </h2>
        <p className="text-gray-400 text-sm md:text-base font-medium uppercase tracking-widest mb-6 border-b border-gray-800 pb-6">
          WHAT WE OFFERS IN THE CLASSES
        </p>
        <p className="text-gray-300 text-base md:text-lg leading-relaxed">
          Whether you are an aspiring or advanced acting career seeker, we offer
          different classes and levels, from beginner to seasoned professionals.
        </p>
      </div>

      {/* Center Image Block */}
      <div className="w-full lg:w-[30%] min-h-[500px] lg:h-auto relative">
        <img
          src={classesData.centerImage}
          alt="Acting class students"
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30"></div>
      </div>

      {/* Right Feature List */}
      <div className="w-full lg:w-[35%] bg-black p-10 md:p-16 lg:p-20 flex flex-col justify-center gap-12">
        {classesData.curriculum.map((item, index) => (
          <div key={item.id} className="flex flex-col relative group">
            {/* Connecting Timeline Line (Except Last) */}
            {index !== classesData.curriculum.length - 1 && (
              <div className="absolute left-8 top-16 w-0.5 h-full bg-gray-800 group-hover:bg-[#f67d12]/50 transition-colors duration-500"></div>
            )}

            {/* Icon + Title */}
            <div className="flex items-center gap-6 mb-4">
              <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center shrink-0 shadow-lg group-hover:scale-110 group-hover:shadow-[#f67d12]/20 transition-all duration-300 z-10">
                <Icon icon={item.icon} className="w-8 h-8 text-[#f67d12]" />
              </div>
              <h3 className="text-white text-xl md:text-2xl font-bold uppercase tracking-wider">
                {item.title}
              </h3>
            </div>

            {/* Description */}
            <p className="text-gray-400 text-sm md:text-base pl-22 leading-relaxed">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Curriculum;
