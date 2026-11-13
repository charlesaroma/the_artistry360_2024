/* Hero */
import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { motion } from "motion/react";

import TypingText from "@/components/ui/TypingText";
// Served from /public under a fixed name so index.html can preload it.
const posterImage = "/hero-poster.webp";

// The video is decoration. Phones, data-saver and slow connections get the
// poster alone: the first paint never waits on a third-party video.
const wantsVideo = () => {
  const c = navigator.connection;
  return window.matchMedia("(min-width: 1024px)").matches && !c?.saveData && !/(^|-)2g$/.test(c?.effectiveType ?? "");
};

function useHeroVideo() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!wantsVideo()) return undefined;
    const go = () => setShow(true);
    // After the page is idle, so it cannot compete with the first paint.
    const id = "requestIdleCallback" in window ? requestIdleCallback(go, { timeout: 3000 }) : setTimeout(go, 1500);
    return () => ("cancelIdleCallback" in window ? cancelIdleCallback(id) : clearTimeout(id));
  }, []);
  return show;
}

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
  const showVideo = useHeroVideo();
  return (
    <div className="relative w-full h-[80vh] lg:h-screen overflow-hidden bg-surface-primary">
      {/* Background: the poster paints first (it is the page's largest element), the video fades in over it */}
      <img
        src={posterImage}
        alt=""
        width="960"
        height="540"
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none opacity-80 mix-blend-screen"
      />
      {showVideo && (
        <video
          className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none opacity-80 mix-blend-screen"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          aria-hidden="true"
        >
          <source
            src="https://videos.pexels.com/video-files/3163534/3163534-sd_640_360_30fps.mp4"
            type="video/mp4"
          />
        </video>
      )}

      {/* Premium Overlays */}
      <div className="absolute inset-0 z-10 bg-linear-to-b from-surface-primary/80 via-surface-primary/40 to-surface-primary/95"></div>
      <div className="absolute inset-0 z-10 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.8)_100%)]"></div>

      {/* Main Content */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative z-20 w-full h-full flex flex-col items-center justify-center shell text-center"
      >
        {/* Dynamic Highlight Badge */}
        <div className="mb-6 px-4 py-1.5 rounded-full border border-brand/30 bg-brand/10 backdrop-blur-md shadow-[0_0_20px_color-mix(in_oklab,var(--color-brand)_15%,transparent)] flex items-center justify-center">
          <span className="w-2 h-2 rounded-full bg-brand animate-pulse mr-2"></span>
          <span className="text-brand text-xs font-bold uppercase tracking-widest leading-none translate-y-px">
            The Premier Talent Agency
          </span>
        </div>

        {/* Title */}
        <h1 className="text-display text-text-primary mb-4 drop-shadow-2xl">
          Strong, Bold &{" "}
          <span className="text-transparent bg-clip-text bg-linear-to-r from-brand to-brand-light">
            Confident
          </span>
          <span className="sr-only"> — acting academy and screen talent agency in Kampala, Uganda</span>
        </h1>

        {/* Typed Text */}
        <h2 className="text-heading w-full text-text-secondary text-lg font-medium mb-10 max-w-3xl mx-auto h-[40px] flex items-center justify-center">
          <TypingText phrases={PHRASES} />
        </h2>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 mt-2">
          {/* Primary CTA */}
          <button
            type="button"
            onClick={scrollToTalent}
            className="btn btn-primary btn-lg"
          >
            Explore More
          </button>

          {/* Secondary CTA */}
          <NavLink
            to="/gallery"
            className="btn btn-ghost btn-lg bg-surface-card/40 backdrop-blur-md"
          >
            View Gallery
          </NavLink>
        </div>
      </motion.div>
    </div>
  );
};

export default Hero;
