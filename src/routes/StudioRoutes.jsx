/* Studio Routes */
import { Navigate, Route } from "react-router-dom";

import RequireAuth from "@/components/auth/RequireAuth";
import {
  StudioLayout,
  StudioOverview,
  StudioTalent,
  StudioVoting,
  StudioNews,
  StudioGallery,
  StudioStreaming,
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
        <Route path="talent" element={<StudioTalent />} />
        <Route path="voting" element={<StudioVoting />} />
        <Route path="news" element={<StudioNews />} />
        <Route path="gallery" element={<StudioGallery />} />
        <Route path="streaming" element={<StudioStreaming />} />
        <Route path="settings" element={<StudioSettings />} />
      </Route>

      {/* The old admin address keeps working */}
      <Route path="admin/*" element={<Navigate to="/studio" replace />} />
    </>
  );
}
