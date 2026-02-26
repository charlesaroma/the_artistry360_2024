import { NavLink } from "react-router-dom";
import { Icon } from "@iconify/react";

const Footer = () => {
  return (
    <footer className="w-full bg-surface-primary/80 backdrop-blur-xl py-12 px-4 sm:px-6 lg:px-8 border-t border-border-default mt-auto relative z-10">
      <div className="w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 text-center md:text-left">
        {/* ─── About Section ─── */}
        <div className="flex flex-col gap-4 items-center md:items-start">
          <h2 className="text-2xl font-bold text-text-primary">
            The <span className="text-brand">Artistry360</span>
          </h2>
          <p className="text-sm text-text-secondary leading-relaxed max-w-sm">
            A premier acting academy dedicated to transforming aspiring talents
            into consummate professionals through world-class training and
            mentorship.
          </p>
        </div>

        {/* ─── Quick Links ─── */}
        <div className="flex flex-col gap-4 items-center md:items-start">
          <h3 className="text-sm font-bold uppercase tracking-widest text-text-primary">
            Quick Links
          </h3>
          <ul className="flex flex-col gap-3 text-sm text-text-secondary">
            <li>
              <NavLink
                to="/"
                className="hover:text-brand transition-colors flex items-center gap-2 group"
              >
                <span className="w-0 h-px bg-brand group-hover:w-4 transition-all duration-300"></span>
                Home
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/classes"
                className="hover:text-brand transition-colors flex items-center gap-2 group"
              >
                <span className="w-0 h-px bg-brand group-hover:w-4 transition-all duration-300"></span>
                Classes
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/gallery"
                className="hover:text-brand transition-colors flex items-center gap-2 group"
              >
                <span className="w-0 h-px bg-brand group-hover:w-4 transition-all duration-300"></span>
                Gallery
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/contact"
                className="hover:text-brand transition-colors flex items-center gap-2 group"
              >
                <span className="w-0 h-px bg-brand group-hover:w-4 transition-all duration-300"></span>
                Contact Us
              </NavLink>
            </li>
          </ul>
        </div>

        {/* ─── Social Media ─── */}
        <div className="flex flex-col gap-4 items-center md:items-start">
          <h3 className="text-sm font-bold uppercase tracking-widest text-text-primary">
            Connect With Us
          </h3>
          <div className="flex gap-4 justify-center md:justify-start mt-2">
            <a
              href="https://www.tiktok.com/@theartistry360?_t=8jY28YJmEcg&_r=1"
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 bg-surface-card border border-border-default rounded-full text-text-secondary hover:bg-brand hover:border-brand hover:text-surface-primary hover:shadow-[0_0_15px_rgba(246,125,18,0.4)] transition-all duration-300 transform hover:-translate-y-1"
            >
              <Icon icon="ic:baseline-tiktok" className="w-5 h-5" />
            </a>
            <a
              href="https://www.instagram.com/theartistry360/?igsh=NnRmMXRkNWo3cXZs"
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 bg-surface-card border border-border-default rounded-full text-text-secondary hover:bg-brand hover:border-brand hover:text-surface-primary hover:shadow-[0_0_15px_rgba(246,125,18,0.4)] transition-all duration-300 transform hover:-translate-y-1"
            >
              <Icon icon="mdi:instagram" className="w-5 h-5" />
            </a>
            <a
              href="https://www.youtube.com/@theartistry360/videos"
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 bg-surface-card border border-border-default rounded-full text-text-secondary hover:bg-brand hover:border-brand hover:text-surface-primary hover:shadow-[0_0_15px_rgba(246,125,18,0.4)] transition-all duration-300 transform hover:-translate-y-1"
            >
              <Icon icon="mdi:youtube" className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>

      {/* ─── Copyright Line ─── */}
      <div className="w-full max-w-7xl mx-auto mt-16 pt-8 border-t border-border-subtle flex flex-col md:flex-row items-center justify-between text-xs text-text-disabled pb-4">
        <span>
          &copy; {new Date().getFullYear()} The Artistry360. All Rights
          Reserved.
        </span>
        <span className="mt-2 md:mt-0 uppercase tracking-widest font-bold text-[10px]">
          Designed for Excellence
        </span>
      </div>
    </footer>
  );
};

export default Footer;
