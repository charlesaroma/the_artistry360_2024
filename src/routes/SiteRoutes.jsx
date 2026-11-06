/* Site Routes */
import { Route } from "react-router-dom";

import SiteLayout from "./SiteLayout";
import {
  HomePage,
  EventDetailPage,
  AboutPage,
  ClassesPage,
  ProfilesPage,
  ProfileDetailPage,
  BookTalentPage,
  GalleryPage,
  VotingPage,
  OngoingCampaignsPage,
  FinishedCampaignsPage,
  HowToVotePage,
  CampaignDetailPage,
  OrganizerSignupPage,
  ContactPage,
  VotingTermsPage,
  UserAgreementPage,
  PrivacyPage,
  PaymentReturnPage,
  TicketDetailPage,
  TicketsPage,
} from "./SitePages";

// Returned as a fragment so App keeps one <Routes>.
export default function siteRoutes() {
  return (
    <>
      {/* PesaPal's return, often inside the PesaPal window: no header or footer. */}
      <Route path="payment/return/tickets/:id" element={<PaymentReturnPage section="tickets" />} />
      <Route path="payment/return/:campaignId" element={<PaymentReturnPage />} />
      <Route element={<SiteLayout />}>
        <Route index element={<HomePage />} />
        <Route path="events/:id" element={<EventDetailPage />} />
        <Route path="news/:id" element={<EventDetailPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="classes" element={<ClassesPage />} />
        <Route path="profile" element={<ProfilesPage />} />
        <Route path="profile/book" element={<BookTalentPage />} />
        <Route path="profile/:id" element={<ProfileDetailPage />} />
        <Route path="gallery" element={<GalleryPage />} />

        {/* Voting */}
        <Route path="tickets" element={<TicketsPage />} />
        <Route path="tickets/:id" element={<TicketDetailPage />} />
        <Route path="voting" element={<VotingPage />} />
        <Route path="voting/ongoing" element={<OngoingCampaignsPage />} />
        <Route path="voting/finished" element={<FinishedCampaignsPage />} />
        <Route path="voting/how-to-vote" element={<HowToVotePage />} />
        <Route path="voting/:campaignId" element={<CampaignDetailPage />} />
        <Route path="organizer/signup" element={<OrganizerSignupPage />} />

        <Route path="contact" element={<ContactPage />} />

        {/* Legal */}
        <Route path="voting-terms" element={<VotingTermsPage />} />
        <Route path="user-agreement" element={<UserAgreementPage />} />
        <Route path="privacy" element={<PrivacyPage />} />
      </Route>
    </>
  );
}
