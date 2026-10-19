/* Root Application */
import { Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import AppProviders from "./AppProviders";
import ScrollToTop from "./components/layout/ScrollToTop";
import NotFound from "./components/layout/NotFound";
import PageLoader from "./components/ui/PageLoader";
import siteRoutes from "./routes/SiteRoutes";
import studioRoutes from "./routes/StudioRoutes";
import organizerRoutes from "./routes/OrganizerRoutes";

function App() {
  return (
    <AppProviders>
      <BrowserRouter>
        <ScrollToTop />
        {/* Catches chunks rendered outside a layout, e.g. the Studio door and shell */}
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {studioRoutes()}
            {organizerRoutes()}
            {siteRoutes()}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AppProviders>
  );
}

export default App;
