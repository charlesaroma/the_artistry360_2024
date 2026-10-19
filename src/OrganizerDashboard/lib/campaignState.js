/* Campaign State */
// One word for where a campaign is, from the organiser's side.
export const STATES = {
  takenDown: { label: "Taken down", chip: "border-danger/30 bg-danger/10 text-danger" },
  draft: { label: "Draft", chip: "border-white/15 bg-white/5 text-text-secondary" },
  scheduled: { label: "Scheduled", chip: "border-info/30 bg-info/10 text-info" },
  live: { label: "Live", chip: "border-success/30 bg-success-muted text-success" },
  ended: { label: "Ended", chip: "border-white/15 bg-white/5 text-text-muted" },
};

export function stateOf(c) {
  if (c.takenDown) return "takenDown";
  if (c.publishStatus !== "published") return "draft";
  return { upcoming: "scheduled", ongoing: "live", finished: "ended" }[c.status] ?? "draft";
}

/** "12 Oct 2026", or "Not set". */
export const day = (d) => (d ? new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "Not set");
