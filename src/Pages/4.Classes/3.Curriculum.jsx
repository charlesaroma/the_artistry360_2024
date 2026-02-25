import React from "react";
import { classesData } from "./classesData";
import { Icon } from "@iconify/react";
import CenterImage from "../../assets/Images/img2.jpg";

const Curriculum = () => {
  return (
    <div className="w-full bg-[#111111] flex flex-col lg:flex-row min-h-screen">
      {/* Left Text Block */}
      <div className="w-full lg:w-[30%] p-10 md:p-14 lg:p-16 flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-gray-800">
        <h2 className="text-[#f67d12] text-3xl md:text-4xl font-serif font-bold mb-6 uppercase leading-tight">
          CLASSES
        </h2>
        <p className="text-gray-500 text-xs font-medium uppercase tracking-widest mb-5 border-b border-gray-800 pb-5">
          WHAT WE OFFER IN OUR CLASSES
        </p>
        <p className="text-gray-300 text-sm md:text-base leading-relaxed">
          Whether you are an aspiring or advanced acting career seeker, we offer
          different classes and levels, from beginner to seasoned professionals.
        </p>
      </div>

      {/* Center Tall Image Block */}
      <div className="w-full lg:w-[30%] min-h-[400px] lg:min-h-full relative overflow-hidden">
        <img
          src={CenterImage}
          alt="Acting class students"
          className="absolute inset-0 w-full h-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-black/30"></div>
      </div>

      {/* Right Feature List */}
      <div className="w-full lg:w-[40%] bg-black p-10 md:p-14 lg:p-16 flex flex-col justify-center gap-10 border-t lg:border-t-0 lg:border-l border-gray-800">
        {classesData.curriculum.map((item, index) => (
          <div key={item.id} className="flex flex-col relative group">
            {/* Connecting Timeline Line (Except Last) */}
            {index !== classesData.curriculum.length - 1 && (
              <div className="absolute left-8 top-16 w-0.5 h-[calc(100%+2.5rem)] bg-gray-800 group-hover:bg-[#f67d12]/30 transition-colors duration-500"></div>
            )}

            {/* Icon + Title */}
            <div className="flex items-center gap-5 mb-3">
              <div className="w-14 h-14 rounded-full bg-[#1a1a1a] border border-gray-700 flex items-center justify-center shrink-0 shadow-lg group-hover:border-[#f67d12] group-hover:scale-105 transition-all duration-300 z-10">
                <Icon icon={item.icon} className="w-7 h-7 text-[#f67d12]" />
              </div>
              <h3 className="text-white text-lg md:text-xl font-bold uppercase tracking-wider">
                {item.title}
              </h3>
            </div>

            {/* Description — indented to align with title text */}
            <p className="text-gray-400 text-sm leading-relaxed ml-[4.75rem]">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Curriculum;
