/* Vote Orders Seed */
// Payments for votes and VIP packages, as PesaPal's IPN would record them.
// Studio › Voting › Transactions lists them; revenue counts completed ones.
// A demo history from the last week; the /voting checkout adds to it.
const hoursAgo = (h) => new Date(Date.now() - h * 3600_000).toISOString();

const order = (id, h, campaignId, participantId, kind, votes, amountUGX, method, status = "completed") => ({
  id,
  reference: `A360-${id.slice(4).toUpperCase()}`,
  campaignId,
  participantId,
  kind,
  votes,
  amountUGX,
  method,
  status,
  createdAt: hoursAgo(h),
});

export const voteOrdersSeed = [
  order("ord_k1x9", 0.4, "camp_001", "vp_001_01", "votes", 100, 50000, "MTN MoMo"),
  order("ord_k1w2", 1.2, "camp_002", "vp_002_02", "vip", 12, 150000, "Airtel Money"),
  order("ord_k1v7", 2.5, "camp_001", "vp_001_03", "votes", 50, 25000, "MTN MoMo", "pending"),
  order("ord_k1u3", 5, "camp_004", "vp_004_01", "votes", 20, 10000, "Visa card"),
  order("ord_k1t8", 9, "camp_002", "vp_002_01", "votes", 500, 500000, "MTN MoMo"),
  order("ord_k1s4", 14, "camp_001", "vp_001_02", "vip", 10, 90000, "MTN MoMo"),
  order("ord_k1r6", 20, "camp_003", "vp_003_01", "votes", 10, 5000, "Airtel Money", "failed"),
  order("ord_k1q1", 27, "camp_002", "vp_002_03", "votes", 100, 100000, "Airtel Money"),
  order("ord_k1p5", 40, "camp_004", "vp_004_02", "vip", 10, 120000, "Mastercard"),
  order("ord_k1n2", 55, "camp_001", "vp_001_01", "votes", 1000, 500000, "MTN MoMo"),
  order("ord_k1m9", 80, "camp_003", "vp_003_02", "votes", 50, 25000, "MTN MoMo"),
  order("ord_k1l4", 120, "camp_002", "vp_002_04", "votes", 50, 50000, "Airtel Money", "pending"),
];
