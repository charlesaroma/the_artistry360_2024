/* Studio Roles */
// The MOU's roles (clause 3C), as the server has them (server/src/utils/permissions.mjs).
export const ROLES = [
  { value: "super-admin", label: "Super Admin", hint: "Everything, including the team" },
  { value: "content-manager", label: "Content Manager", hint: "Titles, website content, bookings, campaigns" },
  { value: "finance", label: "Finance", hint: "Payments, revenue and payouts" },
  { value: "moderator", label: "Moderator", hint: "Comments and requests" },
];

export const roleLabel = (role) => ROLES.find((r) => r.value === role)?.label ?? role;

/** Enquiries (Overview > Recent enquiries): who replies to them and marks them read. */
export const ENQUIRY_REPLIERS = ["super-admin", "content-manager"];

/** Tickets (Website > Tickets): who posts them and who sees the buyers. Check-in at the door is open to every role. */
export const TICKET_MANAGERS = ["super-admin", "content-manager"];
export const TICKET_SALES_VIEWERS = ["super-admin", "finance", "content-manager"];
