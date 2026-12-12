/* Studio Pages Barrel */
import { lazyPage } from "@/utils/lazyPage";

// Each module is its own chunk, so opening the Studio downloads only the
// shell and the module in view. Folder 1 is the admin door; the rest follow
// the sidebar order (lib/constants.jsx).

// The shell is a chunk of its own; site visitors never download it.
export const StudioLayout = lazyPage(() => import("./StudioLayout"));

// Auth
export const StudioLogin = lazyPage(() => import("./pages/1.auth/studio-login"));
export const StudioInvite = lazyPage(() => import("./pages/1.auth/studio-invite"));

export const StudioOverview = lazyPage(() => import("./pages/2.overview/overview"));

// Streaming
export const StreamingLibrary = lazyPage(() => import("./pages/3.streaming/library/library"));
export const StreamingCatalog = lazyPage(() => import("./pages/3.streaming/catalog/catalog"));
export const StreamingSubscriptions = lazyPage(() => import("./pages/3.streaming/subscriptions/subscriptions"));
export const StreamingAds = lazyPage(() => import("./pages/3.streaming/ads/ads"));
export const StreamingSite = lazyPage(() => import("./pages/3.streaming/stream-site/stream-site"));
export const StreamingTransactions = lazyPage(() => import("./pages/3.streaming/transactions/transactions"));
export const StreamingComments = lazyPage(() => import("./pages/3.streaming/comments/comments"));
export const StreamingPeople = lazyPage(() => import("./pages/3.streaming/people/people"));

// Website
export const StudioTalent = lazyPage(() => import("./pages/4.website/talent/talent"));
export const StudioBookings = lazyPage(() => import("./pages/4.website/bookings/bookings"));
export const StudioTickets = lazyPage(() => import("./pages/4.website/tickets/tickets"));
export const StudioTicketPreview = lazyPage(() => import("./pages/4.website/tickets/preview"));
export const StudioTicketSales = lazyPage(() => import("./pages/4.website/tickets/sales"));
export const StudioTicketCheckIn = lazyPage(() => import("./pages/4.website/tickets/check-in"));
export const StudioClassYears = lazyPage(() => import("./pages/4.website/class-years/class-years"));
export const StudioNews = lazyPage(() => import("./pages/4.website/news/news"));
export const StudioNewsPreview = lazyPage(() => import("./pages/4.website/news/preview"));
export const StudioGallery = lazyPage(() => import("./pages/4.website/gallery/gallery"));
export const StudioLiveClasses = lazyPage(() => import("./pages/4.website/live-classes/live-classes"));

// Voting
export const VotingOverview = lazyPage(() => import("./pages/5.voting/overview/overview"));
export const VotingCampaigns = lazyPage(() => import("./pages/5.voting/campaigns/campaigns"));
export const VotingRequests = lazyPage(() => import("./pages/5.voting/requests/requests"));
export const VotingRevenue = lazyPage(() => import("./pages/5.voting/revenue/revenue"));
export const VotingTransactions = lazyPage(() => import("./pages/5.voting/transactions/transactions"));
export const VotingCampaignVotes = lazyPage(() => import("./pages/5.voting/votes/votes"));
export const VotingOrganisers = lazyPage(() => import("./pages/5.voting/organisers/organisers"));
export const VotingPayouts = lazyPage(() => import("./pages/5.voting/payouts/payouts"));

export const SystemMaintenance = lazyPage(() => import("./pages/6.maintenance/maintenance"));
export const StudioSettings = lazyPage(() => import("./pages/7.settings/settings"));
export const StudioNotifications = lazyPage(() => import("./pages/8.notifications/notifications"));
