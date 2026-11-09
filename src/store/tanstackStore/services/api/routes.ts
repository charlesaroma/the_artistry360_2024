/* Api Route Map */

/**
 * Where each backend module mounts, agreed before the module exists so a
 * service is written against the same path the API will serve. Taken from the
 * MOU scope (A360-RTH-MOU-2026-01, clause 3). Nothing answers on these yet;
 * every service still runs on mocks.
 */
export const API_NAMESPACES = {
  identity: "auth",
  content: "content", // pages, programmes, events, news, team
  gallery: "gallery",
  talent: "talent",
  voting: "voting", // campaigns, contestants, votes
  organisers: "organisers",
  payments: "payments", // PesaPal orders and IPN
  enquiries: "enquiries",
  media: "media",
  analytics: "analytics",
};

/** Live endpoints. Everything absent from here is still a mock. */
export const routes = {
  health: "health",
  studioLogin: "auth/studio/login",
  studioRefresh: "auth/studio/refresh",
  studioLogout: "auth/studio/logout",
  studioMe: "auth/studio/me",
  studioPassword: "auth/studio/password",
  studioSessions: "auth/studio/sessions",
  studioNotifications: "auth/studio/notifications",
  studioInbox: "auth/studio/inbox",
  studioInboxRead: "auth/studio/inbox/read",
  studioInvite: "auth/studio/invite",
  studioTeam: "studio/team",
  memberGoogle: "auth/google",
  memberApple: "auth/apple",
  memberRefresh: "auth/refresh",
  memberLogout: "auth/logout",
  votingCampaigns: "voting/campaigns",
  studioCampaigns: "voting/studio/campaigns",
  studioContestants: "voting/studio/contestants",
  studioVotingStats: "voting/studio/stats",
  organiserRequests: "organisers/requests",
  organizerLogin: "auth/organizer/login",
  organizerRefresh: "auth/organizer/refresh",
  organizerLogout: "auth/organizer/logout",
  organizerInvite: "auth/organizer/invite",
  organizerPortal: "organizer",
  studioOrganizers: "voting/studio/organizers",
  studioPayouts: "voting/studio/payouts",
  paymentOrders: "payments/orders",
  ticketEvents: "tickets/events",
  ticketStudioEvents: "tickets/studio/events",
  ticketCheckIn: "tickets/check-in",
  ticketSales: "tickets/sales",
  paymentCharges: "payments/charges",
  maintenance: "payments/maintenance",
  contentNews: "content/news",
  contentEvents: "content/events",
  gallery: "gallery",
  galleryPhotos: "gallery/photos",
  classYears: "content/class-years",
  classYearsStudio: "content/studio/class-years",
  talent: "talent",
  talentProfiles: "talent/profiles",
  talentMonologues: "talent/monologues",
  talentBookings: "talent/bookings",
  liveClasses: "academy/live-classes",
  classTimetable: "academy/timetable",
  studioOptions: "studio/options",
  studioOverview: "studio/overview",
  enquiries: "enquiries",
  streamingTitles: "streaming/titles",
  studioTitles: "streaming/studio/titles",
  streamingTypes: "streaming/types",
  streamingCategories: "streaming/categories",
  streamingAdvisories: "streaming/advisories",
  streamingPlans: "streaming/plans",
  streamingBillingPeriods: "streaming/billing-periods",
  studioPlans: "streaming/studio/plans",
  streamingSubscribers: "streaming/subscribers",
  streamingAds: "streaming/ads",
  streamingUploads: "streaming/uploads",
  streamingPlayback: "streaming/playback",
  studioPlayback: "streaming/studio/playback",
  studioComments: "streaming/studio/comments",
  streamSite: "stream/site",
};
