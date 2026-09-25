import Icon from "@/components/ui/Icon";
import { Code, Zap } from "lucide-react";
import { Instagram, TikTok, YouTube } from "@/components/ui/BrandIcons";
import { NavLink } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="w-full bg-surface-primary/80 backdrop-blur-xl py-12 px-4 sm:px-6 lg:px-8 border-t border-border-default mt-auto relative z-10">
      <div className="w-full max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-12 text-center md:text-left">
        {/* ─── About Section ─── */}
        <div className="sm:col-span-2 md:col-span-1 flex flex-col gap-4 items-center md:items-start">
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
            {[
              { to: "/", label: "Home" },
              { to: "/classes", label: "Classes" },
              { to: "/gallery", label: "Gallery" },
              { to: "/voting", label: "Voting Campaigns" },
              { to: "/contact", label: "Contact Us" },
            ].map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  className="hover:text-brand transition-colors flex items-center gap-2 group"
                >
                  <span className="w-0 h-px bg-brand group-hover:w-4 transition-all duration-300"></span>
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>

        {/* ─── Legal ─── */}
        <div className="flex flex-col gap-4 items-center md:items-start">
          <h3 className="text-sm font-bold uppercase tracking-widest text-text-primary">
            Legal
          </h3>
          <ul className="flex flex-col gap-3 text-sm text-text-secondary">
            <li>
              <NavLink
                to="/user-agreement"
                className="hover:text-brand transition-colors flex items-center gap-2 group"
              >
                <span className="w-0 h-px bg-brand group-hover:w-4 transition-all duration-300"></span>
                User Agreement
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/voting-terms"
                className="hover:text-brand transition-colors flex items-center gap-2 group"
              >
                <span className="w-0 h-px bg-brand group-hover:w-4 transition-all duration-300"></span>
                Voting Platform Terms
              </NavLink>
            </li>
          </ul>

          {/* Run a Campaign CTA */}
          <div className="mt-2">
            <p className="text-[11px] text-text-disabled uppercase tracking-widest font-bold mb-3">
              Organize a Vote
            </p>
            <NavLink
              to="/organizer/signup"
              className="inline-flex items-center gap-2 px-4 py-2 bg-brand/10 hover:bg-brand/20 border border-brand/30 text-brand text-[11px] font-bold uppercase tracking-widest rounded-full transition-all duration-300 hover:-translate-y-0.5"
            >
              <Icon icon={Zap} className="w-3.5 h-3.5" />
              Run a Campaign
            </NavLink>
          </div>
        </div>

        {/* ─── Connect ─── */}
        <div className="flex flex-col gap-4 items-center md:items-start">
          <h3 className="text-sm font-bold uppercase tracking-widest text-text-primary">
            Connect With Us
          </h3>
          <div className="flex gap-4 justify-center md:justify-start mt-2">
            <a
              href="https://www.tiktok.com/@theartistry360?_t=8jY28YJmEcg&_r=1"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok"
              className="p-3 bg-surface-card border border-border-default rounded-full text-text-secondary hover:bg-brand hover:border-brand hover:text-surface-primary hover:shadow-[0_0_15px_color-mix(in_oklab,var(--color-brand)_40%,transparent)] transition-all duration-300 transform hover:-translate-y-1"
            >
              <Icon icon={TikTok} className="w-5 h-5" />
            </a>
            <a
              href="https://www.instagram.com/theartistry360/?igsh=NnRmMXRkNWo3cXZs"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="p-3 bg-surface-card border border-border-default rounded-full text-text-secondary hover:bg-brand hover:border-brand hover:text-surface-primary hover:shadow-[0_0_15px_color-mix(in_oklab,var(--color-brand)_40%,transparent)] transition-all duration-300 transform hover:-translate-y-1"
            >
              <Icon icon={Instagram} className="w-5 h-5" />
            </a>
            <a
              href="https://www.youtube.com/@theartistry360/videos"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              className="p-3 bg-surface-card border border-border-default rounded-full text-text-secondary hover:bg-brand hover:border-brand hover:text-surface-primary hover:shadow-[0_0_15px_color-mix(in_oklab,var(--color-brand)_40%,transparent)] transition-all duration-300 transform hover:-translate-y-1"
            >
              <Icon icon={YouTube} className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>

      {/* ─── Copyright Bar ─── */}
      <div className="w-full max-w-7xl mx-auto mt-16 pt-8 border-t border-border-subtle flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-text-disabled pb-4">
        <span>
          &copy; {new Date().getFullYear()} The Artistry360. All Rights
          Reserved.
        </span>

        <div className="flex items-center gap-4">
          <NavLink
            to="/user-agreement"
            className="hover:text-brand transition-colors"
          >
            User Agreement
          </NavLink>
          <span className="opacity-30">|</span>
          <NavLink
            to="/voting-terms"
            className="hover:text-brand transition-colors"
          >
            Voting Terms
          </NavLink>
        </div>

        <span className="flex items-center gap-1.5 uppercase tracking-widest font-bold text-[10px]">
          <Icon icon={Code} className="w-3 h-3 text-brand" />
          Developed by <span className="text-brand ml-1">Charles Aroma</span>
        </span>
      </div>
    </footer>
  );
};

export default Footer;
