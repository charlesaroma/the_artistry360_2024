// ─── Dashboard Home Data ───
// KPI Statistics, Quick Actions, Recent Activity, and Inquiries

export const dashboardStats = [
  { title: "Active Students", value: "248", icon: "mdi:school", colorClass: "text-info", change: "+12%", changeType: "up" },
  { title: "Signed Talent", value: "142", icon: "mdi:account-star", colorClass: "text-brand", change: "+3", changeType: "up" },
  { title: "Live Campaigns", value: "3", icon: "mdi:vote-outline", colorClass: "text-success", change: "2 ending soon", changeType: "neutral" },
  { title: "Open Inquiries", value: "18", icon: "mdi:email-multiple", colorClass: "text-warning", change: "5 unread", changeType: "neutral" },
];

export const quickActions = [
  { label: "Add Talent", icon: "mdi:account-plus", route: "/admin/talent", color: "text-brand" },
  { label: "New Campaign", icon: "mdi:rocket-launch", route: "/admin/voting", color: "text-success" },
  { label: "Write Article", icon: "mdi:newspaper-plus", route: "/admin/news", color: "text-info" },
  { label: "Upload Photos", icon: "mdi:image-plus", route: "/admin/gallery", color: "text-warning" },
];

export const recentActivity = [
  { action: "New talent added", detail: "Talent T-011 was added to the roster", time: "5 mins ago", icon: "mdi:account-plus", color: "text-brand" },
  { action: "Campaign ended", detail: "\"Actor of the Month\" concluded with 2,340 votes", time: "1 hour ago", icon: "mdi:flag-checkered", color: "text-success" },
  { action: "Premium vote purchased", detail: "50 boost votes for T-003 — UGX 25,000", time: "3 hours ago", icon: "mdi:star-circle", color: "text-warning" },
  { action: "Inquiry received", detail: "Patricia A. inquired about voice acting classes", time: "Yesterday", icon: "mdi:email-arrow-right", color: "text-info" },
  { action: "Gallery updated", detail: "12 new photos uploaded to the On Set collection", time: "2 days ago", icon: "mdi:image-multiple", color: "text-brand" },
];

export const recentInquiries = [
  { name: "Nakamya Faith", email: "faith.nakamya@example.com", interest: "Acting Tier 1", interestColor: "bg-brand/20 text-brand", time: "2 mins ago" },
  { name: "Mugisha Brian", email: "b.mugisha@artistry.ug", interest: "Photography", interestColor: "bg-info/20 text-info", time: "3 hours ago" },
  { name: "Auma Patricia", email: "p.auma@domain.ug", interest: "General Inquiry", interestColor: "bg-purple-500/20 text-purple-400", time: "Yesterday" },
  { name: "Kato Samuel", email: "s.kato@gmail.com", interest: "Voice Acting", interestColor: "bg-success/20 text-success", time: "2 days ago" },
];
