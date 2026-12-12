/* Studio Routes */
import { Navigate, Route } from "react-router-dom";

import RequireAuth from "@/StudioDashboard/components/auth/RequireAuth";
import {
  StudioLayout,
  StudioLogin,
  StudioInvite,
  StudioOverview,
  StreamingLibrary,
  StreamingCatalog,
  StreamingSubscriptions,
  StreamingAds,
  StreamingSite,
  StudioTalent,
  StudioBookings,
  StudioNews,
  StudioNewsPreview,
  StudioGallery,
  StudioClassYears,
  StudioTicketCheckIn,
  StudioTicketPreview,
  StudioTicketSales,
  StudioTickets,
  // StudioLiveClasses, (a later phase)
  VotingOverview,
  VotingCampaigns,
  VotingRequests,
  VotingRevenue,
  VotingTransactions,
  VotingCampaignVotes,
  VotingOrganisers,
  VotingPayouts,
  StreamingTransactions,
  StreamingComments,
  StreamingPeople,
  SystemMaintenance,
  StudioSettings,
  StudioNotifications,
} from "@/StudioDashboard/StudioPages";

export default function studioRoutes() {
  return (
    <>
      {/* Admin door - full screen, outside the guard and the member login */}
      <Route path="studio/login" element={<StudioLogin />} />
      {/* A set-password link from Settings › Team: the person isn't signed in yet. */}
      <Route path="studio/invite/:token" element={<StudioInvite />} />

      <Route
        path="studio"
        element={
          <RequireAuth>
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
        <Route path="streaming/comments" element={<StreamingComments />} />
        <Route path="streaming/people" element={<StreamingPeople />} />

        {/* Website */}
        <Route path="talent" element={<StudioTalent />} />
        <Route path="bookings" element={<StudioBookings />} />
        <Route path="news" element={<StudioNews />} />
        <Route path="news/:id/preview" element={<StudioNewsPreview />} />
        <Route path="gallery" element={<StudioGallery />} />
        <Route path="class-years" element={<StudioClassYears />} />
        <Route path="tickets" element={<StudioTickets />} />
        <Route path="tickets/check-in" element={<StudioTicketCheckIn />} />
        <Route path="tickets/:id/preview" element={<StudioTicketPreview />} />
        <Route path="tickets/:id/sales" element={<StudioTicketSales />} />
        {/* Live classes are a later phase (with its menu item in StudioDashboard/lib/constants.jsx). */}
        {/* <Route path="live-classes" element={<StudioLiveClasses />} /> */}
        {/* Old address from when live classes sat under Streaming */}
        {/* <Route path="streaming/live" element={<Navigate to="/studio/live-classes" replace />} /> */}

        {/* Voting */}
        <Route path="voting" element={<VotingOverview />} />
        <Route path="voting/campaigns" element={<VotingCampaigns />} />
        <Route path="voting/campaigns/:id/votes" element={<VotingCampaignVotes />} />
        <Route path="voting/requests" element={<VotingRequests />} />
        <Route path="voting/revenue" element={<VotingRevenue />} />
        <Route path="streaming/transactions" element={<StreamingTransactions />} />
        <Route path="voting/organisers" element={<VotingOrganisers />} />
        <Route path="voting/payouts" element={<VotingPayouts />} />
        <Route path="voting/transactions" element={<VotingTransactions />} />
        <Route path="maintenance" element={<SystemMaintenance />} />
        <Route path="notifications" element={<StudioNotifications />} />
        <Route path="settings" element={<StudioSettings />} />
      </Route>

      {/* The old admin address keeps working */}
      <Route path="admin/*" element={<Navigate to="/studio" replace />} />
    </>
  );
}
