/* Footer */
import Icon from "@/components/ui/Icon";
import { Code, Users, Zap } from "lucide-react";
import { Instagram, TikTok, WhatsApp, YouTube } from "@/components/ui/BrandIcons";
import { NavLink } from "react-router-dom";
import { useCommunity } from "@/store/tanstackStore/queries/site";
import { communityLink, whatsappLink } from "@/utils/siteContact";

const Footer = () => {
  // The WhatsApp Channel or Group the Studio set up; nothing shows while it is off.
  const { data: communitySettings } = useCommunity();
  const community = communityLink(communitySettings);
  return (
    <footer className="relative z-10 mt-auto w-full border-t border-border-default bg-surface-primary/80 pt-16 backdrop-blur-xl">
      <div className="shell grid grid-cols-1 gap-12 text-center sm:grid-cols-2 md:grid-cols-4 md:text-left">
        {/* About Section */}
        <div className="sm:col-span-2 md:col-span-1 flex flex-col gap-4 items-center md:items-start">
          <h2 className="text-heading text-text-primary">
            The <span className="text-brand">Artistry360</span>
          </h2>
          <p className="text-sm text-text-secondary leading-relaxed max-w-sm">
            A premier acting academy dedicated to transforming aspiring talents
            into consummate professionals through world-class training and
            mentorship.
          </p>
        </div>

        {/* Quick Links */}
        <div className="flex flex-col gap-4 items-center md:items-start">
          <h3 className="text-sm font-bold uppercase tracking-widest text-text-primary">
            Quick Links
          </h3>
          <ul className="flex flex-col text-sm text-text-secondary">
            {[
              { to: "/", label: "Home" },
              { to: "/classes", label: "Classes" },
              { to: "/gallery", label: "Gallery" },
              { to: "/voting", label: "Voting Campaigns" },
              { to: "/tickets", label: "Tickets" },
              { to: "/contact", label: "Contact Us" },
            ].map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  className="hover:text-brand transition-colors flex min-h-11 items-center gap-2 group"
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>

        {/* Legal */}
        <div className="flex flex-col gap-4 items-center md:items-start">
          <h3 className="text-sm font-bold uppercase tracking-widest text-text-primary">
            Legal
          </h3>
          <ul className="flex flex-col text-sm text-text-secondary">
            <li>
              <NavLink
                to="/user-agreement"
                className="hover:text-brand transition-colors flex min-h-11 items-center gap-2 group"
              >
                User Agreement
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/voting-terms"
                className="hover:text-brand transition-colors flex min-h-11 items-center gap-2 group"
              >
                Voting Platform Terms
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/privacy"
                className="hover:text-brand transition-colors flex min-h-11 items-center gap-2 group"
              >
                Privacy Policy
              </NavLink>
            </li>
          </ul>

          {/* Run a Campaign CTA */}
          <div className="mt-2">
            <p className="text-xs text-text-muted uppercase tracking-widest font-bold mb-3">
              Organize a Vote
            </p>
            <NavLink
              to="/organizer/signup"
              className="btn btn-soft btn-sm"
            >
              <Icon icon={Zap} className="w-3.5 h-3.5" />
              Run a Campaign
            </NavLink>
          </div>
        </div>

        {/* Connect */}
        <div className="flex flex-col gap-4 items-center md:items-start">
          <h3 className="text-sm font-bold uppercase tracking-widest text-text-primary">
            Connect With Us
          </h3>
          <div className="flex gap-4 justify-center md:justify-start mt-2">
            <a
              href="https://www.tiktok.com/@theartistry360"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok"
              className="p-3 bg-surface-card border border-border-default rounded-full text-text-secondary hover:bg-brand hover:border-brand hover:text-surface-primary hover:shadow-[0_0_15px_color-mix(in_oklab,var(--color-brand)_40%,transparent)] transition-all duration-300 transform hover:-translate-y-1"
            >
              <Icon icon={TikTok} className="w-5 h-5" />
            </a>
            <a
              href="https://www.instagram.com/theartistry360/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="p-3 bg-surface-card border border-border-default rounded-full text-text-secondary hover:bg-brand hover:border-brand hover:text-surface-primary hover:shadow-[0_0_15px_color-mix(in_oklab,var(--color-brand)_40%,transparent)] transition-all duration-300 transform hover:-translate-y-1"
            >
              <Icon icon={Instagram} className="w-5 h-5" />
            </a>
            <a
              href="https://www.youtube.com/@theartistry360"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              className="p-3 bg-surface-card border border-border-default rounded-full text-text-secondary hover:bg-brand hover:border-brand hover:text-surface-primary hover:shadow-[0_0_15px_color-mix(in_oklab,var(--color-brand)_40%,transparent)] transition-all duration-300 transform hover:-translate-y-1"
            >
              <Icon icon={YouTube} className="w-5 h-5" />
            </a>
            <a
              href={whatsappLink("Hello The Artistry360, I have a question.")}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp"
              className="p-3 bg-surface-card border border-border-default rounded-full text-text-secondary hover:bg-[#25D366] hover:border-[#25D366] hover:text-surface-primary transition-all duration-300"
            >
              <Icon icon={WhatsApp} className="w-5 h-5" />
            </a>
          </div>
          {community && (
            <a
              href={community.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex min-h-11 items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand hover:text-brand-light"
            >
              <Icon icon={Users} className="w-4 h-4" /> {community.label}
            </a>
          )}
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="shell mt-16 flex flex-col items-center justify-between gap-3 border-t border-border-subtle py-8 text-xs text-text-muted md:flex-row">
        <span>
          &copy; {new Date().getFullYear()} The Artistry360. All Rights
          Reserved.
        </span>

        <div className="flex items-center gap-4">
          <NavLink
            to="/user-agreement"
            className="inline-flex min-h-11 items-center hover:text-brand transition-colors"
          >
            User Agreement
          </NavLink>
          <span className="opacity-30">|</span>
          <NavLink
            to="/voting-terms"
            className="inline-flex min-h-11 items-center hover:text-brand transition-colors"
          >
            Voting Terms
          </NavLink>
          <span className="opacity-30">|</span>
          <NavLink
            to="/privacy"
            className="inline-flex min-h-11 items-center hover:text-brand transition-colors"
          >
            Privacy
          </NavLink>
        </div>

        <span className="flex items-center gap-1.5 uppercase tracking-widest font-bold text-xs">
          <Icon icon={Code} className="w-3 h-3 text-brand" />
          Developed by <span className="text-brand ml-1">Charles Aroma</span>
        </span>
      </div>
    </footer>
  );
};

export default Footer;
