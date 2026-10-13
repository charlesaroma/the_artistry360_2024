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

export default function StudioLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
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
      <StudioSidebar mobileOpen={menuOpen} onClose={() => setMenuOpen(false)} />

      <main ref={mainRef} className="flex flex-1 flex-col overflow-y-auto overflow-x-hidden">
        <StudioHeader onOpenMenu={() => setMenuOpen(true)} onLogout={handleLogout} />
        <div className="min-w-0 flex-1 p-4 sm:p-6 md:p-10">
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
