/* Studio Constants */
import { Clapperboard, Images, LayoutDashboard, Newspaper, Settings, UserStar, Vote } from "lucide-react";

/**
 * Sidebar order. The page folder numbers under pages/ follow this list, so a
 * new module is added here and gets the next number.
 */
export const STUDIO_NAV = [
  { to: "/studio", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/studio/streaming", label: "Streaming", icon: Clapperboard },
  { to: "/studio/talent", label: "Talent", icon: UserStar },
  { to: "/studio/voting", label: "Voting", icon: Vote },
  { to: "/studio/news", label: "News & Events", icon: Newspaper },
  { to: "/studio/gallery", label: "Gallery", icon: Images },
  { to: "/studio/settings", label: "Settings", icon: Settings },
];

export const STUDIO_NOTIFICATIONS = [
  { id: 1, text: "New inquiry from Nakamya Faith", time: "2 min ago", read: false },
  { id: 2, text: "Voting campaign 'Rising Star' reached 10k votes", time: "1 hr ago", read: false },
  { id: 3, text: "New talent Mwesigwa Paul added", time: "3 hrs ago", read: true },
  { id: 4, text: "Gallery photo approved", time: "Yesterday", read: true },
];
