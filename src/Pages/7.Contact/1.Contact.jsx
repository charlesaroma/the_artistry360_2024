import React from "react";
import ContactInfo from "./ContactInfo";
import ContactForm from "./ContactForm";

const Contact = () => {
  return (
    <div className="w-full min-h-screen bg-black relative flex flex-col font-sans pt-[12vh] pb-24 z-0">
      {/* Dynamic Background Image with Overlay */}
      <div className="absolute inset-0 w-full h-full z-[-1] overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&q=80&w=2000"
          alt="Studio Background"
          className="w-full h-full object-cover opacity-20"
        />
        {/* Three step gradient to anchor header and footer to black */}
        <div className="absolute inset-0 bg-linear-to-b from-black via-black/70 to-[#0a0a0a]"></div>
      </div>

      <div className="w-full max-w-7xl mx-auto px-[5%] flex flex-col items-center z-10">
        {/* Header Section */}
        <div className="w-full flex flex-col items-center text-center mb-16 md:mb-20">
          <p className="text-[#f67d12] text-xs font-bold tracking-widest uppercase mb-3 drop-shadow-sm">
            Reach Out To Us
          </p>
          <h1 className="text-white text-5xl md:text-6xl font-serif font-bold tracking-wide mb-6 drop-shadow-xl">
            Get In{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-[#f67d12] to-yellow-500">
              Touch
            </span>
          </h1>
          <p className="text-gray-300 max-w-2xl text-sm md:text-base leading-relaxed">
            Whether you have a question about our masterclasses, want to join
            our talent pool, or just want to collaborate, our team at The
            Artistry360 is ready to help.
          </p>
        </div>

        {/* Two-Column Grid container */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-5 gap-12 lg:gap-8 xl:gap-16 items-start">
          {/* Left Column: Info Cards (Glassmorphism) */}
          <div className="lg:col-span-2">
            <ContactInfo />
          </div>

          {/* Right Column: Form Container */}
          <div className="lg:col-span-3">
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
