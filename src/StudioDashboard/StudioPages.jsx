/* Studio Pages Barrel */
import { lazy } from "react";

// Each module is its own chunk, so opening the Studio downloads only the
// shell and the module in view. Folder 1 is the admin door; the rest follow
// the sidebar order (lib/constants.jsx).

// The shell is a chunk of its own; site visitors never download it.
export const StudioLayout = lazy(() => import("./StudioLayout"));

// Auth
export const StudioLogin = lazy(() => import("./pages/1.auth/studio-login"));

export const StudioOverview = lazy(() => import("./pages/2.overview/overview"));

// Streaming
export const StreamingLibrary = lazy(() => import("./pages/3.streaming/1.library/library"));
export const StreamingCatalog = lazy(() => import("./pages/3.streaming/2.catalog/catalog"));
export const StreamingSubscriptions = lazy(() => import("./pages/3.streaming/3.subscriptions/subscriptions"));
export const StreamingAds = lazy(() => import("./pages/3.streaming/4.ads/ads"));
export const StreamingSite = lazy(() => import("./pages/3.streaming/5.stream-site/stream-site"));
export const StreamingTransactions = lazy(() => import("./pages/3.streaming/6.transactions/transactions"));

// Website
export const StudioTalent = lazy(() => import("./pages/4.website/1.talent/talent"));
export const StudioBookings = lazy(() => import("./pages/4.website/2.bookings/bookings"));
export const StudioNews = lazy(() => import("./pages/4.website/3.news/news"));
export const StudioNewsPreview = lazy(() => import("./pages/4.website/3.news/preview"));
export const StudioGallery = lazy(() => import("./pages/4.website/4.gallery/gallery"));
export const StudioLiveClasses = lazy(() => import("./pages/4.website/5.live-classes/live-classes"));

// Voting
export const VotingOverview = lazy(() => import("./pages/5.voting/1.overview/overview"));
export const VotingCampaigns = lazy(() => import("./pages/5.voting/2.campaigns/campaigns"));
export const VotingRequests = lazy(() => import("./pages/5.voting/3.requests/requests"));
export const VotingRevenue = lazy(() => import("./pages/5.voting/4.revenue/revenue"));
export const VotingTransactions = lazy(() => import("./pages/5.voting/5.transactions/transactions"));

export const StudioSettings = lazy(() => import("./pages/6.settings/settings"));
