/* Studio Pages Barrel */
import { lazy } from "react";

// Each module is its own chunk, so opening the Studio downloads only the
// shell and the module in view. Folder 1 is the admin door; the rest follow
// the sidebar order (lib/constants.jsx).

// The shell is a chunk of its own; site visitors never download it.
export const StudioLayout = lazy(() => import("./StudioLayout"));

// Auth
export const StudioLogin = lazy(() => import("./pages/1.auth/studio-login"));
export const StudioInvite = lazy(() => import("./pages/1.auth/studio-invite"));

export const StudioOverview = lazy(() => import("./pages/2.overview/overview"));

// Streaming
export const StreamingLibrary = lazy(() => import("./pages/3.streaming/library/library"));
export const StreamingCatalog = lazy(() => import("./pages/3.streaming/catalog/catalog"));
export const StreamingSubscriptions = lazy(() => import("./pages/3.streaming/subscriptions/subscriptions"));
export const StreamingAds = lazy(() => import("./pages/3.streaming/ads/ads"));
export const StreamingSite = lazy(() => import("./pages/3.streaming/stream-site/stream-site"));
export const StreamingTransactions = lazy(() => import("./pages/3.streaming/transactions/transactions"));
export const StreamingComments = lazy(() => import("./pages/3.streaming/comments/comments"));

// Website
export const StudioTalent = lazy(() => import("./pages/4.website/talent/talent"));
export const StudioBookings = lazy(() => import("./pages/4.website/bookings/bookings"));
export const StudioTickets = lazy(() => import("./pages/4.website/tickets/tickets"));
export const StudioTicketPreview = lazy(() => import("./pages/4.website/tickets/preview"));
export const StudioTicketSales = lazy(() => import("./pages/4.website/tickets/sales"));
export const StudioTicketCheckIn = lazy(() => import("./pages/4.website/tickets/check-in"));
export const StudioClassYears = lazy(() => import("./pages/4.website/class-years/class-years"));
export const StudioNews = lazy(() => import("./pages/4.website/news/news"));
export const StudioNewsPreview = lazy(() => import("./pages/4.website/news/preview"));
export const StudioGallery = lazy(() => import("./pages/4.website/gallery/gallery"));
export const StudioLiveClasses = lazy(() => import("./pages/4.website/live-classes/live-classes"));

// Voting
export const VotingOverview = lazy(() => import("./pages/5.voting/overview/overview"));
export const VotingCampaigns = lazy(() => import("./pages/5.voting/campaigns/campaigns"));
export const VotingRequests = lazy(() => import("./pages/5.voting/requests/requests"));
export const VotingRevenue = lazy(() => import("./pages/5.voting/revenue/revenue"));
export const VotingTransactions = lazy(() => import("./pages/5.voting/transactions/transactions"));
export const VotingCampaignVotes = lazy(() => import("./pages/5.voting/votes/votes"));
export const VotingOrganisers = lazy(() => import("./pages/5.voting/organisers/organisers"));
export const VotingPayouts = lazy(() => import("./pages/5.voting/payouts/payouts"));

export const SystemMaintenance = lazy(() => import("./pages/6.maintenance/maintenance"));
export const StudioSettings = lazy(() => import("./pages/7.settings/settings"));
export const StudioNotifications = lazy(() => import("./pages/8.notifications/notifications"));
