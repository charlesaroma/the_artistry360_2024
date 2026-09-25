/* Site Shell */
import { Suspense } from "react";
import { Outlet } from "react-router-dom";

import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer/Footer";
import MotionRoot from "@/components/motion/MotionRoot";
import PageLoader from "@/components/ui/PageLoader";

export default function SiteLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <MotionRoot />
      <Navbar />
      <main className="grow">
        {/* Navbar and footer stay painted while a page chunk loads */}
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
