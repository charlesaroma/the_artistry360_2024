/* Studio Header */
import { Link } from "react-router-dom";
import { ExternalLink, Menu } from "lucide-react";

import NotificationsMenu from "./NotificationsMenu";
import StudioBreadcrumb from "./StudioBreadcrumb";
import ProfileMenu from "./ProfileMenu";

export default function StudioHeader({ onToggleMenu, navCollapsed = false, onLogout }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border-subtle bg-surface-elevated/90 px-4 backdrop-blur-sm sm:px-6">
      {/* Menu toggle: opens the drawer below lg; from lg up it hides or shows the sidebar. */}
      <button type="button" onClick={onToggleMenu} aria-label="Menu" aria-expanded={!navCollapsed} className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center text-text-primary">
        <Menu className="h-6 w-6" aria-hidden="true" />
      </button>
      <StudioBreadcrumb />
      <div className="flex items-center gap-1">
        {/* A new tab keeps the Studio open with any unsaved work. */}
        <Link to="/" target="_blank" rel="noreferrer" className="hidden min-h-11 items-center gap-2 px-3 text-xs font-bold uppercase tracking-widest text-text-muted hover:text-brand sm:flex">
          View site <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
        <NotificationsMenu />
        <ProfileMenu onLogout={onLogout} />
      </div>
    </header>
  );
}
