/* Mobile Menu */
import { NavLink } from "react-router-dom";

import { cn } from "@/utils/cn";
import { NAV_CTA, NAV_ITEMS } from "./navbarMenu";

// Staggered entrance, driven by transition delays so it costs no JS per frame.
const stagger = (open, i) => ({
  transitionDelay: open ? `${i * 60}ms` : "0ms",
  opacity: open ? 1 : 0,
  transform: open ? "translateY(0)" : "translateY(12px)",
});

export default function MobileMenu({ open, onClose }) {
  return (
    <div
      id="mobile-menu"
      aria-hidden={!open}
      inert={!open}
      className={cn(
        "fixed inset-0 z-40 flex flex-col items-center justify-center bg-surface-primary transition-opacity duration-400 ease-out lg:hidden",
        open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
      )}
    >
      <div className="pointer-events-none absolute left-1/2 top-1/4 h-[300px] w-[300px] -translate-x-1/2 rounded-full bg-brand/8 blur-[100px]" />

      <ul className="flex flex-col items-center gap-4">
        {NAV_ITEMS.map((item, i) => (
          <li key={item.path} className="transition-all duration-500 ease-out" style={stagger(open, i)}>
            <NavLink
              to={item.path}
              end={item.path === "/"}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  "inline-flex min-h-11 items-center text-lg font-semibold uppercase tracking-[0.2em] transition-colors duration-200",
                  isActive ? "text-brand" : "text-text-secondary hover:text-text-primary",
                )
              }
            >
              {item.title}
            </NavLink>
          </li>
        ))}
      </ul>

      <div className="mt-10 transition-all duration-500 ease-out" style={stagger(open, NAV_ITEMS.length + 1)}>
        <NavLink
          to={NAV_CTA.path}
          onClick={onClose}
          className="inline-flex min-h-11 items-center rounded-full bg-brand px-8 text-xs font-bold uppercase tracking-[0.15em] text-surface-primary shadow-[0_2px_16px_color-mix(in_oklab,var(--color-brand)_30%,transparent)] transition-colors hover:bg-brand-light"
        >
          {NAV_CTA.title}
        </NavLink>
      </div>
    </div>
  );
}
