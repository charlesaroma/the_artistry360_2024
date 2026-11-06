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
        data-glass=""
        className="molten-glass fixed inset-x-[max(0.5rem,calc(clamp(1rem,4vw,3.5rem)-1.25rem))] top-3 z-50 mx-auto flex h-14 max-w-[calc(92rem-2*clamp(1rem,4vw,3.5rem)+2.5rem)] items-center justify-between rounded-2xl px-5 md:top-4"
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
