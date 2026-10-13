/* Studio Constants */
import {
  Activity,
  Banknote,
  CalendarCheck,
  Clapperboard,
  CreditCard,
  Film,
  Globe,
  Images,
  Inbox,
  LayoutDashboard,
  Megaphone,
  MonitorPlay,
  Newspaper,
  Radio,
  ReceiptText,
  Settings,
  Tags,
  Trophy,
  UserStar,
  Vote,
} from "lucide-react";

/**
 * Sidebar order, in groups. Folder numbers under pages/ follow this list,
 * one past the sidebar position because 1.auth comes first: a group is a
 * numbered folder (3.streaming) holding numbered modules
 * (1.library, 3.catalog …). A group without a label renders as a
 * plain link. `badge` names a count from useNavBadges (things waiting there).
 */
export const STUDIO_NAV = [
  { id: "overview", items: [{ to: "/studio", label: "Overview", icon: LayoutDashboard, end: true, badge: "enquiries" }] },
  {
    id: "streaming",
    label: "Streaming",
    icon: Clapperboard,
    items: [
      { to: "/studio/streaming", label: "Library", icon: Film, end: true },
      { to: "/studio/streaming/catalog", label: "Types & Categories", icon: Tags },
      { to: "/studio/streaming/subscriptions", label: "Subscriptions", icon: CreditCard },
      { to: "/studio/streaming/ads", label: "Ads", icon: Megaphone },
      { to: "/studio/streaming/site", label: "Stream Site", icon: MonitorPlay },
      { to: "/studio/streaming/transactions", label: "Transactions", icon: ReceiptText },
    ],
  },
  {
    id: "website",
    label: "Website",
    icon: Globe,
    items: [
      { to: "/studio/talent", label: "Talent", icon: UserStar },
      { to: "/studio/bookings", label: "Bookings", icon: CalendarCheck, badge: "bookings" },
      { to: "/studio/news", label: "News & Events", icon: Newspaper },
      { to: "/studio/gallery", label: "Gallery", icon: Images },
      { to: "/studio/live-classes", label: "Live Classes", icon: Radio },
    ],
  },
  {
    id: "voting",
    label: "Voting",
    icon: Vote,
    items: [
      { to: "/studio/voting", label: "Overview", icon: Activity, end: true },
      { to: "/studio/voting/campaigns", label: "Campaigns", icon: Trophy },
      { to: "/studio/voting/requests", label: "Requests", icon: Inbox, badge: "requests" },
      { to: "/studio/voting/revenue", label: "Revenue", icon: Banknote },
      { to: "/studio/voting/transactions", label: "Transactions", icon: ReceiptText, badge: "payments" },
    ],
  },
  { id: "settings", items: [{ to: "/studio/settings", label: "Settings", icon: Settings }] },
];

export const STUDIO_NOTIFICATIONS = [
  { id: 1, text: "New inquiry from Nakamya Faith", time: "2 min ago", read: false },
  { id: 2, text: "Voting campaign 'Rising Star' reached 10k votes", time: "1 hr ago", read: false },
  { id: 3, text: "New talent Mwesigwa Paul added", time: "3 hrs ago", read: true },
  { id: 4, text: "Gallery photo approved", time: "Yesterday", read: true },
];
