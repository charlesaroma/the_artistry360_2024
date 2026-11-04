/* Studio Roles */
// The MOU's roles (clause 3C), as the server has them (server/src/utils/permissions.mjs).
export const ROLES = [
  { value: "super-admin", label: "Super Admin", hint: "Everything, including the team" },
  { value: "content-manager", label: "Content Manager", hint: "Titles, website content, bookings, campaigns" },
  { value: "finance", label: "Finance", hint: "Payments, revenue and payouts" },
  { value: "moderator", label: "Moderator", hint: "Comments and requests" },
];

export const roleLabel = (role) => ROLES.find((r) => r.value === role)?.label ?? role;
