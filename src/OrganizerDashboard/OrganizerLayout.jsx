/* Organiser Shell */
import { Suspense, useEffect, useRef } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";

import QueryErrorBoundary from "@/components/layout/QueryErrorBoundary";
import BrandLogo from "@/components/ui/brand/BrandLogo";
import PageLoader from "@/components/ui/PageLoader";
import { useAuth } from "@/store/context/AuthContext";
import { useLiveInvalidation } from "@/store/tanstackStore/realtime/useLiveInvalidation";
import { cn } from "@/utils/cn";
import { ORGANIZER_NAV } from "./components/nav";

/** The logo with the workspace name under it. */
function Mark({ className }) {
  return (
    <Link to="/organizer" className="flex flex-col items-center gap-1.5" aria-label="Campaign Manager home">
      <BrandLogo label="The Artistry360" className={className} />
      <span className="rounded-full border border-brand/30 bg-brand/10 px-2.5 py-0.5 text-[0.625rem] font-bold uppercase tracking-[0.3em] text-brand">Campaign Manager</span>
    </Link>
  );
}

/**
 * The organiser dashboard: a sidebar on wide screens, a bottom tab bar on
 * phones (most partners run their campaign from one). The organisation's
 * name and sign out sit in the header.
 */
export default function OrganizerLayout() {
  const { organizer, signOut } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const mainRef = useRef(null);
  // Their own campaigns' changes (a vote, a payment), once the socket is on.
  useLiveInvalidation("organizer");

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [pathname]);

  const leave = async () => {
    await signOut("organizer");
    navigate("/organizer/login", { replace: true });
  };
  const active = (item) => (item.match ? item.match(pathname) : pathname.startsWith(item.to));

  return (
    <div className="flex h-dvh overflow-hidden bg-surface-secondary text-text-primary">
      {/* Sidebar */}
      <aside className="relative z-20 hidden w-60 shrink-0 flex-col border-r border-white/5 bg-surface-elevated/80 md:flex">
        <div className="flex justify-center border-b border-white/5 px-6 py-6">
          <Mark className="h-11 w-auto" />
        </div>
        <nav aria-label="Campaign Manager" className="flex flex-1 flex-col gap-1 p-3">
          {ORGANIZER_NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              aria-current={active(item) ? "page" : undefined}
              className={cn("flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors", active(item) ? "bg-brand/15 text-brand" : "text-text-secondary hover:bg-white/5 hover:text-text-primary")}
            >
              <item.icon className="h-4 w-4" aria-hidden="true" /> {item.label}
            </Link>
          ))}
        </nav>
      </aside>

      {/* `relative` makes this pane the containing block for anything positioned inside it (screen-reader labels, popovers). Without it they escape the pane and stretch the whole page, so scrolling past the end moved the entire shell. */}
      <main ref={mainRef} className="relative flex flex-1 flex-col overflow-y-auto overflow-x-hidden">
        {/* Header */}
        <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-3 border-b border-white/5 bg-surface-secondary/90 px-4 backdrop-blur-xl sm:px-6">
          <span className="md:hidden"><BrandLogo label="The Artistry360" className="h-8 w-auto" /></span>
          <p className="hidden min-w-0 truncate text-sm text-text-muted md:block">
            Signed in as <span className="font-semibold text-text-primary">{organizer?.orgName}</span>
          </p>
          <button type="button" onClick={leave} className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-text-secondary hover:bg-white/5 hover:text-text-primary">
            <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
          </button>
        </header>

        <div className="min-w-0 flex-1 p-4 pb-28 sm:p-6 md:p-10 md:pb-10">
          <QueryErrorBoundary resetKey={pathname}>
            <Suspense fallback={<PageLoader className="min-h-[60vh]" />}>
              <Outlet />
            </Suspense>
          </QueryErrorBoundary>
        </div>
      </main>

      {/* Bottom tabs (phones) */}
      <nav aria-label="Campaign Manager" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-white/10 bg-surface-elevated/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
        {ORGANIZER_NAV.map((item) => (
          <Link key={item.to} to={item.to} aria-current={active(item) ? "page" : undefined} className={cn("flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold", active(item) ? "text-brand" : "text-text-muted")}>
            <item.icon className="h-5 w-5" aria-hidden="true" />
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
