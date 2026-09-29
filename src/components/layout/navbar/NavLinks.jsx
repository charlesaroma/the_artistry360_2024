/* Desktop Nav Links */
import { NavLink } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

import { cn } from "@/utils/cn";
import { prefetchSitePath } from "@/store/tanstackStore/queries/site";
import { NAV_CTA, NAV_ITEMS } from "./navbarMenu";

export default function NavLinks() {
  const queryClient = useQueryClient();
  // Hover or focus warms the page's data while its chunk loads.
  const warm = (path) => () => prefetchSitePath(queryClient, path);
  return (
    <>
      <ul className="hidden items-center gap-1 lg:flex">
        {NAV_ITEMS.map((item) => (
          <li key={item.path}>
            <NavLink
              to={item.path}
              end={item.path === "/"}
              onMouseEnter={warm(item.path)}
              onFocus={warm(item.path)}
              className={({ isActive }) =>
                cn(
                  "relative inline-flex min-h-11 items-center rounded-full px-4 text-xs font-semibold uppercase tracking-[0.15em] transition-colors duration-200",
                  isActive ? "bg-brand/10 text-brand" : "text-text-secondary hover:bg-white/4 hover:text-text-primary",
                )
              }
            >
              {item.title}
            </NavLink>
          </li>
        ))}
      </ul>
      <NavLink
        to={NAV_CTA.path}
        className="hidden min-h-11 items-center rounded-full bg-brand px-5 text-xs font-bold uppercase tracking-[0.15em] text-surface-primary shadow-[0_2px_12px_color-mix(in_oklab,var(--color-brand)_30%,transparent)] transition-all duration-200 hover:bg-brand-light hover:shadow-[0_4px_20px_color-mix(in_oklab,var(--color-brand)_40%,transparent)] lg:inline-flex"
      >
        {NAV_CTA.title}
      </NavLink>
    </>
  );
}
