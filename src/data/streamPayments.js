/* Stream Payments Seed */
// Money from stream.theartistry360.com and the app: new subscriptions,
// renewals and pay-per-view titles, as PesaPal's IPN (web) or the app stores
// (in-app) would record them. Studio › Streaming › Transactions lists them.
// A demo history from the last two weeks.
const hoursAgo = (h) => new Date(Date.now() - h * 3600_000).toISOString();

// [id, hours ago, kind, payer, email, planId | titleId, amount, method, status]
const rows = [
  ["0001", 2, "subscription", "Nakato Grace", "grace.n@example.com", "plan_monthly", 20000, "MTN MoMo"],
  ["0002", 5, "ppv", "Kato Henry", "henry.k@example.com", "ttl_003", 15000, "Airtel Money"],
  ["0003", 7, "renewal", "Okello David", "d.okello@example.com", "plan_yearly", 200000, "Visa card"],
  ["0004", 9, "ppv", "Auma Patience", "p.auma@example.com", "ttl_003", 15000, "MTN MoMo", "pending"],
  ["0005", 13, "subscription", "Ssemakula Ivan", "ivan.s@example.com", "plan_quarterly", 55000, "MTN MoMo"],
  ["0006", 20, "subscription", "Mugisha Kevin", "kevin.m@example.com", "plan_monthly", 20000, "Google Play"],
  ["0007", 26, "renewal", "Atim Joan", "joan.atim@example.com", "plan_monthly", 20000, "Airtel Money", "failed"],
  ["0008", 31, "ppv", "Nansubuga Gloria", "gloria.n@example.com", "ttl_003", 15000, "App Store"],
  ["0009", 40, "subscription", "Namirembe Sylvia", "sylvia.n@example.com", "plan_yearly", 200000, "Mastercard"],
  ["0010", 46, "renewal", "Achan Doreen", "doreen.a@example.com", "plan_monthly", 20000, "MTN MoMo"],
  ["0011", 52, "subscription", "Lubega Timothy", "tim.l@example.com", "plan_monthly", 20000, "MTN MoMo", "pending"],
  ["0012", 60, "ppv", "Wasswa Allan", "allan.w@example.com", "ttl_003", 15000, "MTN MoMo"],
  ["0013", 75, "subscription", "Nakimuli Vivian", "vivian.n@example.com", "plan_quarterly", 55000, "Airtel Money"],
  ["0014", 90, "renewal", "Kizza Ivan", "ivan.kizza@example.com", "plan_monthly", 20000, "Google Play"],
  ["0015", 110, "subscription", "Apio Mercy", "mercy.a@example.com", "plan_monthly", 20000, "MTN MoMo", "failed"],
  ["0016", 130, "ppv", "Tusiime Moses", "moses.t@example.com", "ttl_003", 15000, "Visa card"],
  ["0017", 150, "subscription", "Nabukenya Phiona", "phiona.n@example.com", "plan_monthly", 20000, "Airtel Money"],
  ["0018", 180, "renewal", "Kobusingye Joan", "joan.k@example.com", "plan_quarterly", 55000, "MTN MoMo"],
  ["0019", 210, "subscription", "Ochen Collins", "collins.o@example.com", "plan_yearly", 200000, "App Store"],
  ["0020", 260, "ppv", "Nalwoga Esther", "esther.n@example.com", "ttl_003", 15000, "MTN MoMo"],
  ["0021", 300, "subscription", "Asiimwe Linda", "linda.a@example.com", "plan_monthly", 20000, "MTN MoMo"],
];

export const streamPaymentsSeed = rows.map(([n, h, kind, payerName, payerEmail, itemId, amountUGX, method, status = "completed"]) => ({
  id: `spay_${n}`,
  reference: `A360S-${n}`,
  kind,
  payerName,
  payerEmail,
  ...(kind === "ppv" ? { titleId: itemId } : { planId: itemId }),
  amountUGX,
  method,
  status,
  createdAt: hoursAgo(h),
}));
