/* Studio Overview Service */
import { mockApi } from "@/api/mock";
import {
  dashboardStats,
  quickActions,
  recentActivity,
  recentInquiries,
} from "@/data/studioOverview";

export function getOverview() {
  return mockApi(() => ({ dashboardStats, quickActions, recentActivity, recentInquiries }));
}
