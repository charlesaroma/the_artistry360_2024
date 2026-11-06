/* Studio Sidebar */
import { X } from "lucide-react";

import BrandLogo from "@/components/ui/brand/BrandLogo";
import { cn } from "@/utils/cn";
import StudioNavList from "./StudioNavList";

/** The logo with "Studio" under it: the one place the product is named. */
function StudioMark({ className }) {
  return (
    <span className="flex flex-col items-center gap-1.5">
      <BrandLogo label="The Artistry360 Studio" className={className} />
      <span className="rounded-full border border-brand/30 bg-brand/10 px-2.5 py-0.5 text-[0.625rem] font-bold uppercase tracking-[0.3em] text-brand">Studio</span>
    </span>
  );
}

export default function StudioSidebar({ mobileOpen, collapsed = false, onClose }) {
  return (
    <>
      {/* Desktop (lg and up): a column the header button can hide */}
      <aside className={cn("relative z-20 hidden w-64 shrink-0 flex-col overflow-hidden border-r border-white/5 bg-surface-elevated/80 backdrop-blur-xl", !collapsed && "lg:flex")} aria-hidden={collapsed}>
        <div className="pointer-events-none absolute -left-24 -top-24 h-48 w-48 rounded-full bg-brand/10 blur-[80px]" />
        <div className="relative z-10 flex items-center justify-center border-b border-white/5 px-8 py-6">
          <StudioMark className="h-12 w-auto" />
        </div>
        <StudioNavList />
      </aside>

      {/* Drawer (phones and tablets) - always mounted so it can animate */}
      <div
        className={cn(
          "fixed inset-0 z-50 transition-opacity duration-300 lg:hidden",
          mobileOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
        )}
        aria-hidden={!mobileOpen}
      >
        <div className="absolute inset-0 bg-black/60" onClick={onClose} />
        <aside
          className={cn(
            "absolute left-0 top-0 flex h-full w-72 flex-col border-r border-border-subtle bg-surface-elevated transition-transform duration-300 ease-out",
            mobileOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex items-center justify-between border-b border-border-subtle p-6">
            <StudioMark className="h-10 w-auto" />
            <button type="button" onClick={onClose} aria-label="Close menu" className="grid h-11 w-11 cursor-pointer place-items-center text-text-muted hover:text-text-primary">
              <X className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
          <StudioNavList onNavigate={onClose} />
        </aside>
      </div>
    </>
  );
}
