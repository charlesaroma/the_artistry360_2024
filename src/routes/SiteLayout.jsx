/* Site Shell */
import { Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";

import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer/Footer";
import MotionRoot from "@/components/motion/MotionRoot";
import QueryErrorBoundary from "@/components/layout/QueryErrorBoundary";
import RouteSeo from "@/components/seo/RouteSeo";
import PageLoader from "@/components/ui/PageLoader";

export default function SiteLayout() {
  const { pathname } = useLocation();
  return (
    <div className="flex min-h-dvh flex-col">
      <RouteSeo />
      <MotionRoot />
      <Navbar />
      <main className="grow">
        {/* Navbar and footer stay painted while a page chunk loads */}
        <QueryErrorBoundary resetKey={pathname} support>
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </QueryErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}
