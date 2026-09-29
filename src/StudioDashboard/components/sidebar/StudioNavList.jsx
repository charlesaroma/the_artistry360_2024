/* Studio Nav List */
import { useState } from "react";
import { matchPath, NavLink, useLocation } from "react-router-dom";
import { ChevronDown, LogOut } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

import { cn } from "@/utils/cn";
import { STUDIO_NAV } from "@/StudioDashboard/lib/constants";
import { prefetchStudioPath } from "@/store/tanstackStore/queries/staff";

const linkClass = (nested) => ({ isActive }) =>
  cn(
    "group relative flex min-h-11 items-center gap-3 rounded-xl px-4 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-brand",
    nested && "min-h-10 pl-11 text-sm",
    isActive
      ? nested
        ? "bg-brand/10 font-bold text-brand"
        : "bg-brand font-bold text-surface-primary shadow-[0_0_20px_color-mix(in_oklab,var(--color-brand)_30%,transparent)]"
      : "text-text-muted hover:bg-white/5 hover:text-text-primary",
  );

function Link({ item, nested, onNavigate }) {
  const { icon: Glyph } = item;
  const queryClient = useQueryClient();
  // Hover or focus warms the module's data while its chunk loads.
  const warm = () => prefetchStudioPath(queryClient, item.to);
  return (
    <NavLink to={item.to} end={item.end} className={linkClass(nested)} onClick={onNavigate} onMouseEnter={warm} onFocus={warm}>
      <Glyph className={cn("shrink-0", nested ? "h-4 w-4" : "h-5 w-5")} aria-hidden="true" />
      <span className="truncate">{item.label}</span>
    </NavLink>
  );
}

export default function StudioNavList({ onNavigate, onLogout }) {
  const { pathname } = useLocation();
  // A group follows the page until someone opens or closes it by hand.
  const [manual, setManual] = useState({});

  return (
    <>
      <nav aria-label="Studio" className="relative z-10 flex flex-1 flex-col gap-1 overflow-y-auto p-4">
        {STUDIO_NAV.map((group) => {
          if (!group.label) return <Link key={group.id} item={group.items[0]} onNavigate={onNavigate} />;

          const holdsActive = group.items.some((i) => matchPath({ path: i.to, end: Boolean(i.end) }, pathname));
          const open = manual[group.id] ?? holdsActive;
          const { icon: Glyph } = group;
          return (
            <div key={group.id} className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => setManual((m) => ({ ...m, [group.id]: !open }))}
                aria-expanded={open}
                aria-controls={`nav-${group.id}`}
                className={cn(
                  "flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-4 text-left transition-colors hover:bg-white/5",
                  holdsActive ? "text-text-primary" : "text-text-muted hover:text-text-primary",
                )}
              >
                <Glyph className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="flex-1 font-semibold">{group.label}</span>
                <ChevronDown className={cn("h-4 w-4 transition-transform duration-200", open && "rotate-180")} aria-hidden="true" />
              </button>
              {open && (
                <div id={`nav-${group.id}`} className="relative flex flex-col gap-1">
                  <span className="absolute bottom-2 left-6.5 top-2 w-px bg-border-default" aria-hidden="true" />
                  {group.items.map((item) => <Link key={item.to} item={item} nested onNavigate={onNavigate} />)}
                </div>
              )}
            </div>
          );
        })}
      </nav>
      <div className="relative z-10 border-t border-white/5 p-4">
        <button
          type="button"
          onClick={onLogout}
          className="group flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-4 text-text-muted transition-colors hover:bg-brand/5 hover:text-brand"
        >
          <LogOut className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          <span className="text-xs font-bold uppercase tracking-widest">Log out</span>
        </button>
      </div>
    </>
  );
}
