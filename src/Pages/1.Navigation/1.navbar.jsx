// src/Pages/1.Navigation/1.navbar.jsx
import { useState, useEffect } from "react";
import { NavLink, Link } from "react-router-dom";
import { Icon } from "@iconify/react";
import Logo from "../../assets/Images/Logo.png";

// ─── Menu Item Data ───
const MenuItemData = [
  { title: "Home", path: "/" },
  { title: "Classes", path: "/classes" },
  { title: "Profiles", path: "/profile" },
  { title: "Gallery", path: "/gallery" },
  { title: "Voting", path: "/voting" },
  { title: "Contact", path: "/contact" },
];

const NavMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // ─── Scroll-Aware Compact State ───
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // ─── Lock body scroll when mobile menu is open ───
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <>
      {/* ─── Floating Glassmorphic Navbar ─── */}
      <nav
        className={`fixed z-50 top-3 left-3 right-3 md:top-4 md:left-6 md:right-6 lg:left-10 lg:right-10 rounded-2xl flex items-center justify-between px-5 lg:px-8 border border-white/[0.08] transition-all duration-500 ease-out ${
          scrolled
            ? "h-12 bg-surface-primary/80 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.4)]"
            : "h-14 bg-surface-primary/50 backdrop-blur-md shadow-[0_4px_24px_rgba(0,0,0,0.2)]"
        }`}
      >
        {/* ─── Logo ─── */}
        <Link
          to="/"
          className="relative z-50 flex items-center shrink-0"
          onClick={() => setIsOpen(false)}
        >
          <img
            src={Logo}
            className={`w-auto transition-all duration-500 cursor-pointer ${scrolled ? "h-7" : "h-8"}`}
            alt="The Artistry360"
          />
        </Link>

        {/* ─── Desktop Menu Links ─── */}
        <div className="hidden lg:flex items-center gap-1">
          {MenuItemData.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `relative text-[11px] font-semibold uppercase tracking-[0.15em] px-4 py-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                  isActive
                    ? "bg-brand/10 text-brand"
                    : "text-text-secondary hover:text-text-primary hover:bg-white/[0.04]"
                }`
              }
              style={{ textDecoration: "none" }}
            >
              {item.title}
            </NavLink>
          ))}
        </div>

        {/* ─── Desktop CTA (optional accent) ─── */}
        <div className="hidden lg:flex items-center">
          <NavLink
            to="/contact"
            className="text-[10px] font-bold uppercase tracking-[0.15em] bg-brand hover:bg-brand-light text-surface-primary px-5 py-2 rounded-full transition-all duration-200 cursor-pointer shadow-[0_2px_12px_rgba(246,125,18,0.3)] hover:shadow-[0_4px_20px_rgba(246,125,18,0.4)]"
            style={{ textDecoration: "none" }}
          >
            Get in Touch
          </NavLink>
        </div>

        {/* ─── Mobile Hamburger Button ─── */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="lg:hidden relative z-50 w-9 h-9 flex items-center justify-center rounded-lg hover:bg-white/[0.06] transition-colors duration-200 cursor-pointer"
          aria-label="Toggle menu"
          aria-expanded={isOpen}
        >
          <Icon
            icon={isOpen ? "mdi:close" : "mdi:menu"}
            className={`w-5 h-5 transition-colors duration-200 ${isOpen ? "text-brand" : "text-text-primary"}`}
          />
        </button>
      </nav>

      {/* ─── Mobile Fullscreen Menu Overlay ─── */}
      <div
        className={`fixed inset-0 z-40 bg-surface-primary flex flex-col items-center justify-center transition-all duration-400 ease-out will-change-[opacity,transform] ${
          isOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        {/* ─── Ambient Glow ─── */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[300px] h-[300px] bg-brand/8 rounded-full blur-[100px] pointer-events-none"></div>

        {/* ─── Mobile Menu Links ─── */}
        <ul className="flex flex-col items-center gap-6">
          {MenuItemData.map((item, index) => (
            <li
              key={item.path}
              className="transition-all duration-500 ease-out"
              style={{
                transitionDelay: isOpen ? `${index * 60}ms` : "0ms",
                opacity: isOpen ? 1 : 0,
                transform: isOpen ? "translateY(0)" : "translateY(12px)",
              }}
            >
              <NavLink
                to={item.path}
                end={item.path === "/"}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  `text-lg font-semibold uppercase tracking-[0.2em] transition-colors duration-200 cursor-pointer ${
                    isActive
                      ? "text-brand"
                      : "text-text-secondary hover:text-text-primary"
                  }`
                }
                style={{ textDecoration: "none" }}
              >
                {item.title}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* ─── Mobile CTA ─── */}
        <div
          className="mt-10 transition-all duration-500 ease-out"
          style={{
            transitionDelay: isOpen
              ? `${MenuItemData.length * 60 + 40}ms`
              : "0ms",
            opacity: isOpen ? 1 : 0,
            transform: isOpen ? "translateY(0)" : "translateY(12px)",
          }}
        >
          <NavLink
            to="/contact"
            onClick={() => setIsOpen(false)}
            className="text-xs font-bold uppercase tracking-[0.15em] bg-brand hover:bg-brand-light text-surface-primary px-8 py-3 rounded-full transition-all duration-200 cursor-pointer shadow-[0_2px_16px_rgba(246,125,18,0.3)]"
            style={{ textDecoration: "none" }}
          >
            Get in Touch
          </NavLink>
        </div>
      </div>
    </>
  );
};

export default NavMenu;
