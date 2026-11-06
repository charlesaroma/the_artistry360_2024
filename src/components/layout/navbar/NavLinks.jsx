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
      <ul className="hidden items-center gap-0.5 lg:flex xl:gap-1">
        {NAV_ITEMS.map((item) => (
          <li key={item.path}>
            <NavLink
              to={item.path}
              // Home is only active on the home page itself, not on every page under it.
              end={item.path === "/"}
              onMouseEnter={warm(item.path)}
              onFocus={warm(item.path)}
              className={({ isActive }) =>
                cn(
                  "relative inline-flex min-h-11 items-center rounded-full px-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition-colors duration-200 xl:px-4 xl:tracking-[0.15em]",
                  isActive ? "bg-brand/10 text-brand" : "text-text-secondary hover:bg-white/4 hover:text-text-primary",
                )
              }
            >
              {item.title}
            </NavLink>
          </li>
        ))}
      </ul>
      {/* Call to action, beside the links on desktop. */}
      <NavLink
        to={NAV_CTA.path}
        className="btn btn-primary btn-sm hidden lg:inline-flex"
      >
        {NAV_CTA.title}
      </NavLink>
    </>
  );
}
