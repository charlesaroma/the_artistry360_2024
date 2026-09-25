/* Root Application */
import { Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import AppProviders from "./AppProviders";
import ScrollToTop from "./components/layout/ScrollToTop";
import NotFound from "./components/layout/NotFound";
import PageLoader from "./components/ui/PageLoader";
import authRoutes from "./routes/AuthRoutes";
import siteRoutes from "./routes/SiteRoutes";
import studioRoutes from "./routes/StudioRoutes";

function App() {
  return (
    <AppProviders>
      <BrowserRouter>
        <ScrollToTop />
        {/* Catches chunks rendered outside a layout, e.g. the Studio door and shell */}
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {authRoutes()}
            {studioRoutes()}
            {siteRoutes()}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AppProviders>
  );
}

export default App;
