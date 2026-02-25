import React from "react";
import { Icon } from "@iconify/react";

const ContactInfo = () => {
  const infoCards = [
    {
      icon: "mdi:map-marker",
      title: "Our Location",
      desc: "MTG Junior Academy, Kagwa Road.",
      delay: "delay-100",
    },
    {
      icon: "mdi:phone-in-talk",
      title: "Call Us",
      desc: "+256 702 404 098",
      delay: "delay-200",
    },
    {
      icon: "mdi:email-fast-outline",
      title: "Email Us",
      desc: "eliteshootersug@gmail.com",
      delay: "delay-300",
    },
  ];

  return (
    <div className="w-full flex flex-col gap-6">
      <div className="mb-4">
        <h3 className="text-2xl font-serif font-bold text-white mb-2 tracking-wide">
          Contact Information
        </h3>
        <p className="text-gray-400 text-sm">
          Fill out the form and our team will get back to you within 24 hours.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {infoCards.map((card, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-5 p-6 md:p-8 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.3)] hover:bg-white/10 hover:-translate-y-1 hover:border-[#f67d12]/40 transition-all duration-300 group`}
          >
            {/* Icon Container with subtle glow */}
            <div className="w-12 h-12 md:w-14 md:h-14 shrink-0 rounded-full bg-[#f67d12]/10 flex items-center justify-center border border-[#f67d12]/30 group-hover:bg-[#f67d12] transition-colors duration-500 shadow-[0_0_15px_rgba(246,125,18,0.2)] group-hover:shadow-[0_0_20px_rgba(246,125,18,0.6)]">
              <Icon
                icon={card.icon}
                className="w-6 h-6 md:w-7 md:h-7 text-[#f67d12] group-hover:text-black transition-colors duration-500"
              />
            </div>

            <div className="flex flex-col pt-1">
              <h4 className="font-serif font-bold text-lg md:text-xl text-white mb-1 tracking-wide">
                {card.title}
              </h4>
              <p className="text-gray-300 text-sm md:text-base leading-relaxed tracking-wide group-hover:text-white transition-colors duration-300">
                {card.desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ContactInfo;
