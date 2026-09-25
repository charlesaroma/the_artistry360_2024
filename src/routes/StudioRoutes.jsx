/* Studio Routes */
import { Navigate, Route } from "react-router-dom";

import RequireAuth from "@/components/auth/RequireAuth";
import {
  StudioLayout,
  StudioOverview,
  StreamingLibrary,
  StreamingCatalog,
  StreamingSubscriptions,
  StreamingAds,
  StreamingSite,
  StudioTalent,
  StudioNews,
  StudioGallery,
  StudioLiveClasses,
  StudioVoting,
  StudioSettings,
} from "@/StudioDashboard/StudioPages";

export default function studioRoutes() {
  return (
    <>
      <Route
        path="studio"
        element={
          <RequireAuth staff>
            <StudioLayout />
          </RequireAuth>
        }
      >
        <Route index element={<StudioOverview />} />

        {/* Streaming */}
        <Route path="streaming" element={<StreamingLibrary />} />
        <Route path="streaming/catalog" element={<StreamingCatalog />} />
        <Route path="streaming/subscriptions" element={<StreamingSubscriptions />} />
        <Route path="streaming/ads" element={<StreamingAds />} />
        <Route path="streaming/site" element={<StreamingSite />} />

        {/* Website */}
        <Route path="talent" element={<StudioTalent />} />
        <Route path="news" element={<StudioNews />} />
        <Route path="gallery" element={<StudioGallery />} />
        <Route path="live-classes" element={<StudioLiveClasses />} />
        {/* Old address from when live classes sat under Streaming */}
        <Route path="streaming/live" element={<Navigate to="/studio/live-classes" replace />} />

        <Route path="voting" element={<StudioVoting />} />
        <Route path="settings" element={<StudioSettings />} />
      </Route>

      {/* The old admin address keeps working */}
      <Route path="admin/*" element={<Navigate to="/studio" replace />} />
    </>
  );
}
