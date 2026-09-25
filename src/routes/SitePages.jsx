/* Site Pages Barrel */
import { lazy } from "react";

// One chunk per page. Route files import from here so they export nothing
// but their route builders.

export const HomePage = lazy(() => import("@/pages/1.home/home"));
export const AboutPage = lazy(() => import("@/pages/2.about/about"));
export const ClassesPage = lazy(() => import("@/pages/3.classes/classes"));
export const ProfilesPage = lazy(() => import("@/pages/4.profiles/profiles"));
export const ProfileDetailPage = lazy(() => import("@/pages/4.profiles/profile-detail"));
export const GalleryPage = lazy(() => import("@/pages/5.gallery/gallery"));
export const VotingPage = lazy(() => import("@/pages/6.voting/voting"));
export const OngoingCampaignsPage = lazy(() => import("@/pages/6.voting/ongoing"));
export const FinishedCampaignsPage = lazy(() => import("@/pages/6.voting/finished"));
export const HowToVotePage = lazy(() => import("@/pages/6.voting/how-to-vote"));
export const CampaignDetailPage = lazy(() => import("@/pages/6.voting/campaign-detail"));
export const OrganizerSignupPage = lazy(() => import("@/pages/6.voting/organizer-signup"));
export const ContactPage = lazy(() => import("@/pages/7.contact/contact"));
export const VotingTermsPage = lazy(() => import("@/pages/legal/voting-terms"));
export const UserAgreementPage = lazy(() => import("@/pages/legal/user-agreement"));

// Auth
export const LoginPage = lazy(() => import("@/pages/auth/login"));
export const SignupPage = lazy(() => import("@/pages/auth/signup"));
export const ForgotPasswordPage = lazy(() => import("@/pages/auth/forgot-password"));
export const StudioLoginPage = lazy(() => import("@/pages/auth/studio-login"));
