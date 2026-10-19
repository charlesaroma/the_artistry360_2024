/* Organiser Routes */
import { Route } from "react-router-dom";

import RequireOrganizer from "@/OrganizerDashboard/components/RequireOrganizer";
import {
  OrganizerAcceptInvite,
  OrganizerAccount,
  OrganizerCampaign,
  OrganizerHelp,
  OrganizerLayout,
  OrganizerLogin,
  OrganizerOverview,
  OrganizerPayments,
} from "@/OrganizerDashboard/OrganizerPages";

// /organizer/signup (the public request form) stays with the site's routes.
export default function organizerRoutes() {
  return (
    <>
      <Route path="organizer/login" element={<OrganizerLogin />} />
      <Route path="organizer/invite/:token" element={<OrganizerAcceptInvite />} />
      <Route
        path="organizer"
        element={
          <RequireOrganizer>
            <OrganizerLayout />
          </RequireOrganizer>
        }
      >
        <Route index element={<OrganizerOverview />} />
        <Route path="campaigns/:id/:tab?" element={<OrganizerCampaign />} />
        <Route path="payments" element={<OrganizerPayments />} />
        <Route path="account" element={<OrganizerAccount />} />
        <Route path="help" element={<OrganizerHelp />} />
      </Route>
    </>
  );
}
