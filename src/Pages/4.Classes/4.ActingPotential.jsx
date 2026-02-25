import React from "react";
import { classesData } from "./classesData";
import { NavLink } from "react-router-dom";

const ActingPotential = () => {
  return (
    <div className="w-full py-20 px-[5%] bg-[#1a1a1a] flex flex-col items-center justify-center text-center">
      {/* Title */}
      <h2 className="text-[#f67d12] text-3xl md:text-4xl lg:text-5xl font-serif font-bold mb-16">
        Unleash Your Acting Potential
      </h2>

      {/* Image Gallery */}
      <div className="w-full grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-16">
        {classesData.potentialImages.map((item) => (
          <div
            key={item.id}
            className="w-full aspect-square overflow-hidden rounded-sm group shadow-lg"
          >
            <img
              src={item.image}
              alt={`Actor expression ${item.id}`}
              className="w-full h-full object-cover transform group-hover:scale-110 group-hover:rotate-1 transition-all duration-500"
            />
          </div>
        ))}
      </div>

      {/* Description Text */}
      <p className="text-[#F2F2F2] text-sm md:text-base max-w-5xl leading-relaxed mb-10">
        The Artistry360 Academy cultivates raw talent. This program features
        specialized acting methodology tracks dedicated to mastering specific
        techniques. Through an exciting curriculum mirroring the actual casting
        room timeline, aspiring actors can secure intensive, in-depth and
        transformative training ensuring professional and confident execution.
      </p>

      {/* Call to Action Wrapper */}
      <div className="flex items-center justify-center border-x-2 border-gray-600 px-6 py-2">
        <NavLink
          to="/contact"
          className="text-[#f67d12] font-bold text-sm uppercase tracking-widest hover:text-white transition-colors duration-300"
        >
          JOIN US NOW
        </NavLink>
      </div>
    </div>
  );
};

export default ActingPotential;
