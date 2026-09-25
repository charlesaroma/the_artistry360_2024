// Studio Overview seeds: the figures only the backend can know (money,
// members, approvals). Streaming and voting numbers are computed live from
// their own services in services/studio/overviewApi.js.

// Last six months, whole UGX, by revenue source (MOU 3B, 3D).
export const revenueByMonth = [
  { month: "2026-04", subscriptions: 1850000, payPerView: 420000, votes: 2150000 },
  { month: "2026-05", subscriptions: 2100000, payPerView: 510000, votes: 3380000 },
  { month: "2026-06", subscriptions: 2460000, payPerView: 890000, votes: 1920000 },
  { month: "2026-07", subscriptions: 2720000, payPerView: 640000, votes: 2600000 },
  { month: "2026-08", subscriptions: 3180000, payPerView: 1120000, votes: 4050000 },
  { month: "2026-09", subscriptions: 3540000, payPerView: 980000, votes: 3710000 },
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

export const recentActivity = [
  { action: "New subscriber", detail: "Monthly plan paid through MTN MoMo", time: "5 mins ago", tone: "success" },
  { action: "Campaign ended", detail: "\"Actor of the Month\" closed with 2,340 votes", time: "1 hour ago", tone: "info" },
  { action: "Boost votes purchased", detail: "50 votes for T-003 — UGX 25,000", time: "3 hours ago", tone: "gold" },
  { action: "Enquiry received", detail: "Patricia A. asked about screen acting classes", time: "Yesterday", tone: "info" },
  { action: "Gallery updated", detail: "12 new photos in On Set", time: "2 days ago", tone: "brand" },
];

export const recentInquiries = [
  { name: "Nakamya Faith", email: "faith.nakamya@example.com", interest: "Acting Tier 1", time: "2 mins ago" },
  { name: "Mugisha Brian", email: "b.mugisha@example.com", interest: "Masterclass", time: "3 hours ago" },
  { name: "Auma Patricia", email: "p.auma@example.com", interest: "General Inquiry", time: "Yesterday" },
  { name: "Kato Samuel", email: "s.kato@example.com", interest: "Screen Acting", time: "2 days ago" },
];
