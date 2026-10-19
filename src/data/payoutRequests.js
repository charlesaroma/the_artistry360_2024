/* Payout Requests Seed */
// An organiser asks for their share once voting has ended; the Studio pays it
// (mobile money) and marks it paid with the payment reference.
export const payoutRequestsSeed = [
  {
    id: "pay_001",
    organizerId: "org_cityvibe",
    campaignId: "camp_007",
    amountUGX: 4200000,
    method: "MTN MoMo",
    accountName: "City Vibe Records Ltd",
    accountNumber: "+256 783 100 450",
    status: "paid",
    requestedAt: "2026-07-03T10:20:00Z",
    paidAt: "2026-07-05T14:02:00Z",
    reference: "MP260705.1402.A11",
  },
];
