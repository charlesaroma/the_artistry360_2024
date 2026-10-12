/* Booking Statuses */
// One place for each status's label and colours: the table, the filter, the
// detail view and the printout all read this.
export const BOOKING_STATUSES = [
  { value: "new", label: "New", chip: "border-brand/30 bg-brand/10 text-brand" },
  { value: "contacted", label: "Contacted", chip: "border-info/30 bg-info/10 text-info" },
  { value: "confirmed", label: "Confirmed", chip: "border-success/20 bg-success-muted text-success" },
  { value: "declined", label: "Declined", chip: "border-danger/20 bg-danger-muted text-danger" },
];
/** Each talent's own outcome inside one request. */
export const TALENT_OUTCOMES = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "unavailable", label: "Unavailable" },
  { value: "declined", label: "Declined" },
];

export const statusOf = (value) => BOOKING_STATUSES.find((s) => s.value === value) ?? BOOKING_STATUSES[0];

export const formatReceived = (iso) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

/** "T-001 (Amani), T-004 (Grace)": IDs with first names, for staff eyes only. */
export const talentLabel = (ids, names) => ids.map((id) => (names.get(id) ? `${id} (${names.get(id)})` : id)).join(", ");
