/* Organisers Seed */
// Development-only organiser accounts for the mock auth service: the partners
// who run their own campaigns from /organizer. Admins create these (from an
// approved request) and send an invite link; nobody signs up. Passwords here
// are demo values and disappear with the backend (which stores hashes only).
// Demo sign-in: organiser@mtu.ug / demo123 (owns camp_002).

const day = 86400_000;

export const organizersSeed = [
  {
    id: "org_mtu",
    orgName: "MTU Official",
    contactName: "Sarah Namukasa",
    email: "organiser@mtu.ug",
    phone: "+256 772 410 220",
    password: "demo123",
    status: "active",
    sharePercent: 70,
    logo: "",
    invite: null,
    createdAt: new Date(Date.now() - 40 * day).toISOString(),
  },
  {
    id: "org_dance",
    orgName: "Dance UG",
    contactName: "Allan Mugisha",
    email: "hello@danceug.com",
    phone: "+256 701 880 112",
    password: "demo123",
    status: "active",
    sharePercent: 65,
    logo: "",
    invite: null,
    createdAt: new Date(Date.now() - 20 * day).toISOString(),
  },
  {
    id: "org_eafc",
    orgName: "East Africa Film Council",
    contactName: "Ruth Achieng",
    email: "festival@eafc.org",
    phone: "+254 712 330 900",
    password: "",
    status: "invited",
    sharePercent: 70,
    logo: "",
    // Not accepted yet: open /organizer/invite/demo-invite-eafc to set a password.
    invite: { token: "demo-invite-eafc", expiresAt: new Date(Date.now() + 5 * day).toISOString(), usedAt: null },
    createdAt: new Date(Date.now() - 2 * day).toISOString(),
  },
  {
    id: "org_cityvibe",
    orgName: "City Vibe Records",
    contactName: "Brian Ssali",
    email: "team@cityvibe.ug",
    phone: "+256 783 100 450",
    password: "demo123",
    status: "active",
    sharePercent: 60,
    logo: "",
    invite: null,
    createdAt: new Date(Date.now() - 90 * day).toISOString(),
  },
  {
    id: "org_radio",
    orgName: "Uganda Radio Corp",
    contactName: "Moses Tusiime",
    email: "voices@ugradio.co.ug",
    phone: "+256 414 200 300",
    password: "demo123",
    status: "disabled",
    sharePercent: 60,
    logo: "",
    invite: null,
    createdAt: new Date(Date.now() - 120 * day).toISOString(),
  },
];

/** Which partner runs which seeded campaign. */
export const campaignOwners = { camp_002: "org_mtu", camp_005: "org_dance", camp_009: "org_eafc", camp_007: "org_cityvibe", camp_011: "org_radio" };
