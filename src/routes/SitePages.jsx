/* Site Pages Barrel */
import { lazy } from "react";

// One chunk per page. Route files import from here so they export nothing
// but their route builders.

export const HomePage = lazy(() => import("@/pages/1.home/home"));
export const EventDetailPage = lazy(() => import("@/pages/1.home/event-detail"));
export const AboutPage = lazy(() => import("@/pages/2.about/about"));
export const ClassesPage = lazy(() => import("@/pages/3.classes/classes"));
export const ProfilesPage = lazy(() => import("@/pages/4.profiles/profiles"));
export const ProfileDetailPage = lazy(() => import("@/pages/4.profiles/profile-detail"));
export const BookTalentPage = lazy(() => import("@/pages/4.profiles/book"));
export const GalleryPage = lazy(() => import("@/pages/5.gallery/gallery"));
export const VotingPage = lazy(() => import("@/pages/6.voting/voting"));
export const PaymentReturnPage = lazy(() => import("@/pages/6.voting/payment-return"));
export const TicketsPage = lazy(() => import("@/pages/9.tickets/tickets"));
export const TicketDetailPage = lazy(() => import("@/pages/9.tickets/ticket-detail"));
export const OngoingCampaignsPage = lazy(() => import("@/pages/6.voting/ongoing"));
export const FinishedCampaignsPage = lazy(() => import("@/pages/6.voting/finished"));
export const HowToVotePage = lazy(() => import("@/pages/6.voting/how-to-vote"));
export const CampaignDetailPage = lazy(() => import("@/pages/6.voting/campaign-detail"));
export const OrganizerSignupPage = lazy(() => import("@/pages/6.voting/organizer-signup"));
export const ContactPage = lazy(() => import("@/pages/7.contact/contact"));
export const VotingTermsPage = lazy(() => import("@/pages/8.legal/voting-terms"));
export const UserAgreementPage = lazy(() => import("@/pages/8.legal/user-agreement"));
export const PrivacyPage = lazy(() => import("@/pages/8.legal/privacy"));
