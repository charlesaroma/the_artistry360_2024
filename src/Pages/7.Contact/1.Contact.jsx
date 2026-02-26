import React from "react";
import ContactInfo from "./ContactInfo";
import ContactForm from "./ContactForm";

const Contact = () => {
  return (
    <div className="w-full min-h-screen bg-surface-primary relative flex flex-col pt-[12vh] pb-24 z-0 overflow-hidden">
      {/* ─── Dynamic Background Image with Overlay ─── */}
      <div className="absolute inset-0 w-full h-full z-[-1] overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&q=80&w=2000"
          alt="Studio Background"
          className="w-full h-full object-cover opacity-10 mix-blend-screen"
        />
        {/* Three step gradient to anchor header and footer */}
        <div className="absolute inset-0 bg-linear-to-b from-surface-primary via-surface-primary/80 to-surface-secondary"></div>
      </div>

      {/* ─── Main Content ─── */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center z-10">
        {/* ─── Header Section ─── */}
        <div className="w-full flex flex-col items-center text-center mb-16 md:mb-20">
          <div className="flex items-center gap-3 mb-3">
            <span className="w-8 h-px bg-brand"></span>
            <p className="text-brand text-xs font-bold tracking-widest uppercase drop-shadow-sm">
              Reach Out To Us
            </p>
            <span className="w-8 h-px bg-brand"></span>
          </div>
          <h1 className="text-text-primary text-5xl md:text-6xl font-extrabold tracking-tight mb-6 drop-shadow-xl">
            Get In{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-brand to-brand-light">
              Touch
            </span>
          </h1>
          <p className="text-text-secondary max-w-2xl text-sm md:text-base leading-relaxed">
            Whether you have a question about our masterclasses, want to join
            our talent pool, or just want to collaborate, our team at The
            Artistry360 is ready to help.
          </p>
        </div>

        {/* ─── Two-Column Grid Container ─── */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-5 gap-12 lg:gap-8 xl:gap-16 items-start">
          {/* ─── Left Column: Info Cards ─── */}
          <div className="lg:col-span-2 w-full">
            <ContactInfo />
          </div>

          {/* ─── Right Column: Form Container ─── */}
          <div className="lg:col-span-3 w-full bg-surface-card border border-border-default rounded-2xl shadow-2xl p-6 md:p-8 backdrop-blur-xl">
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
