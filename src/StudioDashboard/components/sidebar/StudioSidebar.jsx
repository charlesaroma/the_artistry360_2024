/* Studio Sidebar */
import { X } from "lucide-react";

import BrandLogo from "@/components/ui/brand/BrandLogo";
import { cn } from "@/utils/cn";
import StudioNavList from "./StudioNavList";

export default function StudioSidebar({ mobileOpen, onClose, onLogout }) {
  return (
    <>
      {/* Desktop */}
      <aside className="relative z-20 hidden w-64 shrink-0 flex-col overflow-hidden border-r border-white/5 bg-surface-elevated/80 backdrop-blur-xl md:flex">
        <div className="pointer-events-none absolute -left-24 -top-24 h-48 w-48 rounded-full bg-brand/10 blur-[80px]" />
        <div className="relative z-10 flex items-center justify-center border-b border-white/5 p-8">
          <BrandLogo label="The Artistry360" className="h-12 w-auto" />
        </div>
        <StudioNavList onLogout={onLogout} />
      </aside>

      {/* Mobile drawer - always mounted so it can animate */}
      <div
        className={cn(
          "fixed inset-0 z-50 transition-opacity duration-300 md:hidden",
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
            <BrandLogo label="The Artistry360" className="h-10 w-auto" />
            <button type="button" onClick={onClose} aria-label="Close menu" className="grid h-11 w-11 cursor-pointer place-items-center text-text-muted hover:text-text-primary">
              <X className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
          <StudioNavList onNavigate={onClose} onLogout={onLogout} />
        </aside>
      </div>
    </>
  );
}
