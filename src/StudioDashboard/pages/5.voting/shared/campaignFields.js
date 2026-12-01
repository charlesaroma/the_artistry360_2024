/* Campaign Fields */
// Shared by the campaign form, table and detail panel.
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Kampala" });

/** What a new campaign starts with; also the list of fields the form saves. */
export const emptyCampaign = () => ({
  title: "",
  description: "",
  category: "Acting",
  organizer: "The Artistry360",
  organizerBadge: "official",
  image: "",
  startDate: today(),
  endDate: "",
  // Optional, Kampala: empty opens at 00:00 and closes at 23:59.
  startTime: "",
  endTime: "",
  votePriceUGX: 500,
  vipPriceUGX: 90000,
  vipDailyVotes: 10,
  vipTicketPerk: "",
  // Optional, set per campaign (each school charges its own): unlocks each student's audition video (docs/21).
  registrationFeeUGX: "",
  featured: false,
});

/** "12 Nov 2026, 18:00": a campaign date, with its time when it has one. */
export const dayAndTime = (date, time) =>
  `${new Date(`${date}T12:00:00+03:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}${time ? `, ${time}` : ""}`;

/** Draft is the Studio's choice; upcoming, live and ended follow from the dates. */
export const statusOf = (campaign) => (campaign.publishStatus === "draft" ? "draft" : campaign.status);
