/* Site Pages Barrel */
import { lazyPage } from "@/utils/lazyPage";

// One chunk per page. Route files import from here so they export nothing
// but their route builders.

export const HomePage = lazyPage(() => import("@/pages/1.home/home"));
export const EventDetailPage = lazyPage(() => import("@/pages/1.home/event-detail"));
export const AboutPage = lazyPage(() => import("@/pages/2.about/about"));
export const ClassesPage = lazyPage(() => import("@/pages/3.classes/classes"));
export const ProfilesPage = lazyPage(() => import("@/pages/4.profiles/profiles"));
export const ProfileDetailPage = lazyPage(() => import("@/pages/4.profiles/profile-detail"));
export const BookTalentPage = lazyPage(() => import("@/pages/4.profiles/book"));
export const GalleryPage = lazyPage(() => import("@/pages/5.gallery/gallery"));
export const VotingPage = lazyPage(() => import("@/pages/6.voting/voting"));
export const PaymentReturnPage = lazyPage(() => import("@/pages/6.voting/payment-return"));
export const TicketsPage = lazyPage(() => import("@/pages/9.tickets/tickets"));
export const TicketDetailPage = lazyPage(() => import("@/pages/9.tickets/ticket-detail"));
export const OngoingCampaignsPage = lazyPage(() => import("@/pages/6.voting/ongoing"));
export const FinishedCampaignsPage = lazyPage(() => import("@/pages/6.voting/finished"));
export const HowToVotePage = lazyPage(() => import("@/pages/6.voting/how-to-vote"));
export const CampaignDetailPage = lazyPage(() => import("@/pages/6.voting/campaign-detail"));
export const OrganizerSignupPage = lazyPage(() => import("@/pages/6.voting/organizer-signup"));
export const ContactPage = lazyPage(() => import("@/pages/7.contact/contact"));
export const VotingTermsPage = lazyPage(() => import("@/pages/8.legal/voting-terms"));
export const UserAgreementPage = lazyPage(() => import("@/pages/8.legal/user-agreement"));
export const PrivacyPage = lazyPage(() => import("@/pages/8.legal/privacy"));
