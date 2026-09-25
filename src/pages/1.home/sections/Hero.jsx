import { NavLink } from "react-router-dom";
import { motion } from "motion/react";

import TypingText from "@/components/ui/TypingText";

const PHRASES = [
  "Find Your Spotlight Moments With Us.",
  "Unlock Your True Potential.",
  "Discover Your Inner Strength.",
  "Transform Your Raw Talent.",
  "Achieve Unmatched Excellence.",
  "Build Lasting Confidence.",
];

const scrollToTalent = () =>
  document.getElementById("slider-section")?.scrollIntoView({ behavior: "smooth" });

const Hero = () => {
  return (
    <div className="relative w-full h-[80vh] lg:h-screen overflow-hidden bg-surface-primary">
      {/* ─── Background Video ─── */}
      <video
        className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none opacity-80 mix-blend-screen"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        poster="https://images.pexels.com/videos/3163534/free-video-3163534.jpg?auto=compress&cs=tinysrgb&w=1280"
      >
        <source
          src="https://videos.pexels.com/video-files/3163534/3163534-sd_640_360_30fps.mp4"
          type="video/mp4"
        />
        Your browser does not support the video tag.
      </video>

      {/* ─── Premium Overlays ─── */}
      <div className="absolute inset-0 z-10 bg-linear-to-b from-surface-primary/80 via-surface-primary/40 to-surface-primary/95"></div>
      <div className="absolute inset-0 z-10 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.8)_100%)]"></div>

      {/* ─── Main Content ─── */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative z-20 w-full h-full flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 text-center"
      >
        {/* Dynamic Highlight Badge */}
        <div className="mb-6 px-4 py-1.5 rounded-full border border-brand/30 bg-brand/10 backdrop-blur-md shadow-[0_0_20px_color-mix(in_oklab,var(--color-brand)_15%,transparent)] flex items-center justify-center">
          <span className="w-2 h-2 rounded-full bg-brand animate-pulse mr-2"></span>
          <span className="text-brand text-xs font-bold uppercase tracking-widest leading-none translate-y-px">
            The Premier Talent Agency
          </span>
        </div>

        {/* Title */}
        <h1 className="text-5xl lg:text-7xl xl:text-8xl text-text-primary font-extrabold tracking-tight mb-4 drop-shadow-2xl">
          Strong, Bold &{" "}
          <span className="text-transparent bg-clip-text bg-linear-to-r from-brand to-brand-light">
            Confident
          </span>
        </h1>

        {/* Typed Text */}
        <h2 className="w-full text-text-secondary text-lg sm:text-2xl lg:text-3xl font-medium mb-10 max-w-3xl mx-auto h-[40px] flex items-center justify-center">
          <TypingText phrases={PHRASES} />
        </h2>

        {/* ─── CTA Buttons ─── */}
        <div className="flex flex-col sm:flex-row gap-4 mt-2">
          {/* Primary CTA */}
          <button
            type="button"
            onClick={scrollToTalent}
            className="px-8 py-4 bg-brand text-surface-primary font-bold text-sm uppercase tracking-widest rounded-xl hover:bg-brand-light hover:scale-105 transition-all duration-300 shadow-[0_0_30px_color-mix(in_oklab,var(--color-brand)_40%,transparent)] cursor-pointer backdrop-blur-md"
          >
            Explore More
          </button>

          {/* Secondary CTA */}
          <NavLink
            to="/gallery"
            className="px-8 py-4 bg-surface-card/40 border-2 border-border-subtle text-text-primary font-bold text-sm uppercase tracking-widest rounded-xl hover:border-brand/60 hover:bg-surface-elevated/80 hover:text-brand-light transition-all duration-300 backdrop-blur-md shadow-lg"
          >
            View Gallery
          </NavLink>
        </div>
      </motion.div>
    </div>
  );
};

export default Hero;
