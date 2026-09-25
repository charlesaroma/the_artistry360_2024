import { Banknote, Users, Vote } from "lucide-react";
// Voting Campaigns Data
export const votingCampaigns = [
  { id: "camp_001", title: "Rising Star Challenge", status: "Live", participants: 12, votes: 14500, revenue: "UGX 8,900,000", end: "2026-03-15" },
  { id: "camp_002", title: "Commercial Face 2026", status: "Live", participants: 8, votes: 8900, revenue: "UGX 4,120,000", end: "2026-04-01" },
  { id: "camp_003", title: "Winter Showcase Leads", status: "Completed", participants: 24, votes: 45000, revenue: "UGX 32,500,000", end: "2026-01-15" },
  { id: "camp_004", title: "Kampala Youth Idol", status: "Live", participants: 16, votes: 22300, revenue: "UGX 12,750,000", end: "2026-05-01" },
];

// Voting Global Stats
export const votingGlobalStats = [
  { label: "Total Votes Cast", value: "90,700", icon: Vote, colorClass: "text-brand", bgClass: "bg-brand/10 border-brand/30" },
  { label: "Total Participants", value: "60", icon: Users, colorClass: "text-info", bgClass: "bg-info/10 border-info/30" },
  { label: "Premium Revenue", value: "UGX 58.2M", icon: Banknote, colorClass: "text-success", bgClass: "bg-success/10 border-success/30" },
];
