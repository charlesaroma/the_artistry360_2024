/* Studio Overview Seed */
// Studio Overview seeds, for the mocks: the figures only the server knows
// (money, members, payouts, the activity feed). Live, they come from
// GET studio/overview; streaming and voting numbers are always computed from
// their own services in services/studio/overviewApi.ts.

// Last six months, whole UGX, by revenue source (MOU 3B, 3D).
export const revenueByMonth = [
  { month: "2026-04", subscriptions: 1850000, payPerView: 420000, votes: 2150000, tickets: 0 },
  { month: "2026-05", subscriptions: 2100000, payPerView: 510000, votes: 3380000, tickets: 0 },
  { month: "2026-06", subscriptions: 2460000, payPerView: 890000, votes: 1920000, tickets: 350000 },
  { month: "2026-07", subscriptions: 2720000, payPerView: 640000, votes: 2600000, tickets: 180000 },
  { month: "2026-08", subscriptions: 3180000, payPerView: 1120000, votes: 4050000, tickets: 620000 },
  { month: "2026-09", subscriptions: 3540000, payPerView: 980000, votes: 3710000, tickets: 410000 },
];

export const members = {
  subscribers: 612,
  subscribersChange: 48, // this month
  freeMembers: 2140,
  activeStudents: 248,
};

export const queues = {
  organisersPending: 2,
  campaignsPendingReview: 1,
  enquiriesUnread: 5,
  payoutsDue: 1,
};

// Minutes ago, so the demo feed always reads as recent.
const ago = (minutes) => new Date(Date.now() - minutes * 60000).toISOString();

export const recentActivity = [
  { id: "act-1", action: "New subscriber", detail: "Monthly plan · UGX 25,000 by MTN MoMo", at: ago(5), tone: "success" },
  { id: "act-2", action: "Campaign ended", detail: "\"Actor of the Month\" closed with 2,340 votes", at: ago(60), tone: "info" },
  { id: "act-3", action: "Votes bought", detail: "50 votes in Actor of the Month · UGX 25,000 by Airtel Money", at: ago(180), tone: "gold" },
  { id: "act-4", action: "Enquiry received", detail: "Patricia A.: Screen acting classes", at: ago(26 * 60), tone: "info" },
  { id: "act-5", action: "Booking request", detail: "Daniel K. asked for 2 talents (BK-1004)", at: ago(2 * 24 * 60), tone: "brand" },
];
