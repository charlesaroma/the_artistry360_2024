/* Studio Constants */
import {
  Bell,
  Contact,
  HandCoins,
  MessageSquare,
  Handshake,
  Activity,
  Banknote,
  CalendarCheck,
  Clapperboard,
  CreditCard,
  Film,
  Globe,
  GraduationCap,
  Ticket,
  Images,
  Inbox,
  LayoutDashboard,
  Megaphone,
  MonitorPlay,
  Newspaper,
  // Radio, (Live Classes, a later phase)
  ReceiptText,
  Settings,
  Tags,
  Trophy,
  UserStar,
  Vote,
  Wrench,
} from "lucide-react";
import { streamingPeople } from "@/store/tanstackStore/queries/admin";

/**
 * Sidebar order, in groups. Top-level folders under pages/ are numbered in
 * this order, one past the sidebar position because 1.auth comes first; the
 * modules inside a group are not numbered (3.streaming/library). A group
 * without a label renders as a
 * plain link. `badge` names a count from useNavBadges (things waiting there);
 * `roles`, when set, are the only Studio roles the group shows for.
 */
export const STUDIO_NAV = [
  { id: "overview", items: [{ to: "/studio", label: "Overview", icon: LayoutDashboard, end: true, badge: "enquiries" }] },
  {
    id: "streaming",
    label: "Streaming",
    icon: Clapperboard,
    items: [
      { to: "/studio/streaming", label: "Library", icon: Film, end: true },
      // The saved cast & crew list, once the API has it (demo mode has it now).
      ...(streamingPeople ? [{ to: "/studio/streaming/people", label: "Cast & Crew", icon: Contact }] : []),
      { to: "/studio/streaming/catalog", label: "Types & Categories", icon: Tags },
      { to: "/studio/streaming/subscriptions", label: "Subscriptions", icon: CreditCard },
      { to: "/studio/streaming/ads", label: "Ads", icon: Megaphone },
      { to: "/studio/streaming/site", label: "Stream Site", icon: MonitorPlay },
      { to: "/studio/streaming/comments", label: "Comments", icon: MessageSquare },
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
      { to: "/studio/class-years", label: "Class Photos", icon: GraduationCap },
      { to: "/studio/tickets", label: "Tickets", icon: Ticket },
      // Live classes are a later phase (with its route in routes/StudioRoutes.jsx).
      // { to: "/studio/live-classes", label: "Live Classes", icon: Radio },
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
      { to: "/studio/voting/organisers", label: "Organisers", icon: Handshake },
      { to: "/studio/voting/revenue", label: "Revenue", icon: Banknote },
      { to: "/studio/voting/transactions", label: "Transactions", icon: ReceiptText, badge: "payments" },
      { to: "/studio/voting/payouts", label: "Payouts", icon: HandCoins, badge: "payouts" },
    ],
  },
  // Finance and Super Admins only (`roles`): the developers' share of every payment, and its payouts.
  { id: "maintenance", roles: ["super-admin", "finance"], items: [{ to: "/studio/maintenance", label: "System maintenance", icon: Wrench }] },
  // One link per group: a group without a label shows only its first item.
  { id: "notifications", items: [{ to: "/studio/notifications", label: "Notifications", icon: Bell, badge: "notifications" }] },
  { id: "settings", items: [{ to: "/studio/settings", label: "Settings", icon: Settings }] },
];

