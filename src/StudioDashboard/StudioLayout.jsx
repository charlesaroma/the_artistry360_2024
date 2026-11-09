/* Studio Shell */
import { Suspense, useEffect, useRef, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";

import QueryErrorBoundary from "@/components/layout/QueryErrorBoundary";
import PageLoader from "@/components/ui/PageLoader";
import { useAuth } from "@/store/context/AuthContext";
import { useLiveInvalidation } from "@/store/tanstackStore/realtime/useLiveInvalidation";
import StudioHeader from "./components/header/StudioHeader";
import StudioSidebar from "./components/sidebar/StudioSidebar";
import UploadDock from "./components/UploadDock";
import UploadsProvider from "./lib/uploads/UploadsProvider";
import { useStudioPage } from "./lib/useStudioPage";

const NAV_KEY = "a360-studio-nav-collapsed";
const DESKTOP = "(min-width: 1024px)";

export default function StudioLayout() {
  // Below lg the menu is a drawer (menuOpen); from lg up it is a column that can be hidden (collapsed, remembered).
  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem(NAV_KEY) === "1"; } catch { return false; }
  });
  const toggleMenu = () => {
    if (!window.matchMedia(DESKTOP).matches) return setMenuOpen(true);
    setCollapsed((c) => {
      try { localStorage.setItem(NAV_KEY, c ? "0" : "1"); } catch { /* private mode: lasts this visit */ }
      return !c;
    });
  };
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const mainRef = useRef(null);
  const { pathname } = useLocation();
  // Admin change events (another editor's save, an upload finishing encoding).
  useLiveInvalidation("admin");

  useStudioPage();

  // The main pane scrolls, not the window, so reset it per module.
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [pathname]);

  const handleLogout = async () => {
    setMenuOpen(false);
    await signOut("admin");
    navigate("/studio/login", { replace: true });
  };

  return (
    <UploadsProvider>
    <div className="flex h-dvh overflow-hidden bg-surface-secondary text-text-primary">
      <StudioSidebar mobileOpen={menuOpen} collapsed={collapsed} onClose={() => setMenuOpen(false)} />

      {/* `relative` makes this pane the containing block for anything positioned inside it (screen-reader labels, popovers). Without it they escape the pane and stretch the whole page, so scrolling past the end moved the entire shell. */}
      <main ref={mainRef} className="relative flex flex-1 flex-col overflow-y-auto overflow-x-hidden">
        <StudioHeader onToggleMenu={toggleMenu} navCollapsed={collapsed} onLogout={handleLogout} />
        <div className="min-w-0 flex-1 p-4 sm:p-6 lg:p-10">
          {/* Each module is its own chunk; the shell stays put while one loads */}
          <QueryErrorBoundary resetKey={pathname}>
            <Suspense fallback={<PageLoader className="min-h-[60vh]" />}>
              <Outlet />
            </Suspense>
          </QueryErrorBoundary>
        </div>
      </main>

      {/* Transfers keep running while you move between modules */}
      <UploadDock />
    </div>
    </UploadsProvider>
  );
}
