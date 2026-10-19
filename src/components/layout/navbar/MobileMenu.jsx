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
      // Always mounted so it can fade; hidden and inert while closed so nothing inside takes focus.
      aria-hidden={!open}
      inert={!open}
      className={cn(
        "fixed inset-0 z-40 flex flex-col items-center justify-center bg-surface-primary transition-opacity duration-400 ease-out lg:hidden",
        open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
      )}
    >
      {/* Soft brand glow behind the links. */}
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

      {/* Call to action: arrives just after the last link. */}
      <div className="mt-10 transition-all duration-500 ease-out" style={stagger(open, NAV_ITEMS.length + 1)}>
        <NavLink
          to={NAV_CTA.path}
          onClick={onClose}
          className="btn btn-primary"
        >
          {NAV_CTA.title}
        </NavLink>
      </div>
    </div>
  );
}
