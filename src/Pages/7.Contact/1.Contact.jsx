// src/Pages/7.Contact/1.Contact.jsx
import React from "react";
import ContactInfo from "./3.ContactInfo";
import ContactForm from "./2.ContactForm";

const Contact = () => {
  return (
    <div className="w-full min-h-screen bg-surface-primary relative flex flex-col pt-24 pb-24 z-0 overflow-hidden">
      {/* ─── Ambient Background ─── */}
      <div className="absolute inset-0 w-full h-full z-[-1] overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&q=80&w=2000"
          alt="Studio Background"
          className="w-full h-full object-cover opacity-[0.06] mix-blend-screen"
        />
        <div className="absolute inset-0 bg-linear-to-b from-surface-primary via-surface-primary/80 to-surface-secondary"></div>
      </div>

      {/* ─── Ambient Glows ─── */}
      <div className="absolute top-20 right-1/4 w-[400px] h-[400px] bg-brand/5 rounded-full blur-[100px] pointer-events-none"></div>

      {/* ─── Main Content ─── */}
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col z-10">
        {/* ─── Header Section (compact) ─── */}
        <div className="w-full flex flex-col items-center text-center mb-10">
          <div className="flex items-center gap-3 mb-3">
            <span className="w-8 h-px bg-brand"></span>
            <p className="text-brand text-xs font-bold tracking-widest uppercase">
              Reach Out
            </p>
            <span className="w-8 h-px bg-brand"></span>
          </div>
          <h1 className="text-text-primary text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight mb-3">
            Get In{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-brand to-brand-light">
              Touch
            </span>
          </h1>
          <p className="text-text-secondary max-w-lg text-sm leading-relaxed">
            Whether you have a question about classes, want to join our talent
            pool, or just want to collaborate — we're ready to help.
          </p>
        </div>

        {/* ─── Two-Column Layout ─── */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          {/* ─── Left: Info Cards ─── */}
          <div className="lg:col-span-2 w-full">
            <ContactInfo />
          </div>

          {/* ─── Right: Form ─── */}
          <div className="lg:col-span-3 w-full bg-surface-card/50 backdrop-blur-xl border border-border-default rounded-2xl shadow-2xl p-5 md:p-6">
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
