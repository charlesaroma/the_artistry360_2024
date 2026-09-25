/* Studio Nav List */
import { NavLink } from "react-router-dom";
import { LogOut } from "lucide-react";

import { cn } from "@/utils/cn";
import { STUDIO_NAV } from "@/StudioDashboard/lib/constants";

const linkClass = ({ isActive }) =>
  cn(
    "group relative flex min-h-11 items-center gap-3 overflow-hidden rounded-xl px-4 py-3 transition-all duration-300 focus-visible:outline-2 focus-visible:outline-brand",
    isActive
      ? "bg-brand font-bold text-surface-primary shadow-[0_0_20px_color-mix(in_oklab,var(--color-brand)_30%,transparent)]"
      : "text-text-muted hover:bg-white/5 hover:text-text-primary",
  );

export default function StudioNavList({ onNavigate, onLogout }) {
  return (
    <>
      <nav aria-label="Studio" className="relative z-10 flex flex-1 flex-col gap-2 overflow-y-auto p-4">
        {STUDIO_NAV.map(({ to, label, icon: Glyph, end }) => (
          <NavLink key={to} to={to} end={end} className={linkClass} onClick={onNavigate}>
            <Glyph className="h-5 w-5 transition-transform group-hover:scale-110" aria-hidden="true" />
            <span className="tracking-wide">{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="relative z-10 border-t border-white/5 p-4">
        <button
          type="button"
          onClick={onLogout}
          className="group flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-4 py-3 text-text-muted transition-all hover:bg-brand/5 hover:text-brand"
        >
          <LogOut className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          <span className="text-xs font-bold uppercase tracking-widest">Log out</span>
        </button>
      </div>
    </>
  );
}
