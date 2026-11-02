/* Vote Sources */
// Where a vote came from, as the Studio's vote breakdown and vote list name it.
export const VOTE_SOURCE = {
  free: { label: "Free", tone: "text-text-secondary" },
  vipDaily: { label: "VIP daily", tone: "text-amber-400" },
  bought: { label: "Bought", tone: "text-success" },
  vipInstant: { label: "VIP instant", tone: "text-amber-400" },
};

/** The breakdown's order, carried-over votes last. */
export const BREAKDOWN = [
  ["free", "Free votes"],
  ["vipDaily", "VIP daily votes"],
  ["bought", "Bought votes"],
  ["vipInstant", "VIP instant votes"],
  ["imported", "Carried over"],
];
