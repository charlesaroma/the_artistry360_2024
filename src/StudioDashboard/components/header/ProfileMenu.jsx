/* Profile Menu */
import { useCallback, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { LayoutDashboard, LogOut, Settings } from "lucide-react";

import { useAuth } from "@/store/context/AuthContext";
import { useClickOutside } from "@/StudioDashboard/lib/useClickOutside";

const itemClass =
  "flex min-h-11 w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-sm text-text-secondary transition-colors hover:bg-surface-card hover:text-text-primary";

export default function ProfileMenu({ onLogout }) {
  const { admin } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const close = useCallback(() => setOpen(false), []);
  useClickOutside(ref, close, open);

  const initial = (admin?.name ?? "A").charAt(0).toUpperCase();

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Account menu"
        className="grid h-11 w-11 cursor-pointer place-items-center"
      >
        <span className="grid h-8 w-8 place-items-center rounded-full bg-brand font-bold text-surface-primary">{initial}</span>
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-xl border border-border-subtle bg-surface-elevated shadow-2xl">
          <div className="border-b border-border-subtle px-4 py-3">
            <p className="text-sm font-bold text-text-primary">{admin?.name}</p>
            <p className="truncate text-xs text-text-muted">{admin?.email}</p>
          </div>
          <div className="py-1">
            <Link to="/studio" onClick={close} className={itemClass}>
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" /> Overview
            </Link>
            <Link to="/studio/settings" onClick={close} className={itemClass}>
              <Settings className="h-4 w-4" aria-hidden="true" /> Settings
            </Link>
          </div>
          <div className="border-t border-border-subtle py-1">
            <button type="button" onClick={onLogout} className={`${itemClass} text-danger hover:bg-danger-muted hover:text-danger`}>
              <LogOut className="h-4 w-4" aria-hidden="true" /> Log out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
