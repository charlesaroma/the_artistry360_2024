/* Campaign Fields */
// Shared by the campaign form, table and detail panel.
import { VOTING_CATEGORIES } from "@/utils/voting";

const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Kampala" });

/** What a new campaign starts with; also the list of fields the form saves. */
export const emptyCampaign = () => ({
  title: "",
  description: "",
  category: VOTING_CATEGORIES[0],
  organizer: "The Artistry360",
  organizerBadge: "official",
  image: "",
  startDate: today(),
  endDate: "",
  votePriceUGX: 500,
  vipPriceUGX: 90000,
  vipDailyVotes: 10,
  vipTicketPerk: "",
  featured: false,
});

/** Draft is the Studio's choice; upcoming, live and ended follow from the dates. */
export const statusOf = (campaign) => (campaign.publishStatus === "draft" ? "draft" : campaign.status);
