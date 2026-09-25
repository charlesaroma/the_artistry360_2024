/* Navbar */
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

import Logo from "./Logo";
import MobileMenu from "./MobileMenu";
import NavLinks from "./NavLinks";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  // Links close the menu themselves; this keeps the page still behind it.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      {/* Floating Glass Bar */}
      <nav
        aria-label="Main"
        className="fixed left-3 right-3 top-3 z-50 flex h-14 items-center justify-between rounded-2xl border border-white/8 bg-surface-primary/60 px-5 shadow-[0_4px_24px_rgba(0,0,0,0.25)] backdrop-blur-xl md:left-6 md:right-6 md:top-4 lg:left-10 lg:right-10 lg:px-8"
      >
        <Logo onClick={() => setOpen(false)} />
        <NavLinks />
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="relative z-50 grid h-11 w-11 cursor-pointer place-items-center rounded-lg transition-colors hover:bg-white/6 lg:hidden"
        >
          {open ? <X className="h-5 w-5 text-brand" aria-hidden="true" /> : <Menu className="h-5 w-5 text-text-primary" aria-hidden="true" />}
        </button>
      </nav>

      <MobileMenu open={open} onClose={() => setOpen(false)} />
    </>
  );
}
