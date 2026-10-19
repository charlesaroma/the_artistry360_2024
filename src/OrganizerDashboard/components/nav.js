/* Organiser Navigation */
import { CircleHelp, LayoutGrid, UserRound, Wallet } from "lucide-react";

/** The dashboard's four places; campaigns open from the first. */
export const ORGANIZER_NAV = [
  { to: "/organizer", label: "Campaigns", icon: LayoutGrid, end: false, match: (p) => p === "/organizer" || p.startsWith("/organizer/campaigns") },
  { to: "/organizer/payments", label: "Money", icon: Wallet },
  { to: "/organizer/account", label: "Account", icon: UserRound },
  { to: "/organizer/help", label: "Help", icon: CircleHelp },
];
