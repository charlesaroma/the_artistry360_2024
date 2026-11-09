/* Studio Overview Service */
import { mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
// Live classes are a later phase: with them back, fetch listLiveClasses (../academy/liveClassesApi) below for `academy`.
import { listTitles } from "../streaming/titlesApi";
import { listStudioCampaigns } from "../voting/studioCampaignsApi";
import type { RequestOptions } from "../api/types";
import { listEnquiries } from "../contact/contactApi";
import { listOrganiserRequests } from "../voting/organisersApi";
import { members, queues, recentActivity, revenueByMonth } from "@/data/studioOverview";

type RevenueMonth = (typeof revenueByMonth)[number];

/** What only the server knows (GET studio/overview, server/src/services/studio/overview.mjs). */
interface OverviewFigures {
  /** Null for roles other than Super Admin and Finance. */
  revenue: { months: RevenueMonth[]; thisMonth: number; lastMonth: number } | null;
  members: typeof members & { total: number };
  queues: { payoutsDue: number; maintenanceDue: boolean };
  recentActivity: { id: string; action: string; detail: string; tone: string; at: string }[];
}

const sum = (m: RevenueMonth | undefined) => (m ? m.subscriptions + m.payPerView + m.votes + (m.tickets ?? 0) : 0);

// Mocks: the seeds, as the server would send them.
const seededFigures = (): OverviewFigures => ({
  revenue: { months: revenueByMonth, thisMonth: sum(revenueByMonth.at(-1)), lastMonth: sum(revenueByMonth.at(-2)) },
  members: { ...members, total: members.subscribers + members.freeMembers },
  queues: { payoutsDue: queues.payoutsDue, maintenanceDue: false },
  recentActivity,
});

/**
 * One call for the whole Overview. Money, members, payouts and the activity
 * feed come from the server. Streaming, voting, enquiries and the approval
 * queues are computed from the same services the Studio edits, so they are
 * always in step with those pages.
 */
export async function getOverview({ signal }: RequestOptions = {}) {
  const [figures, titles, campaigns, enquiries, requests] = await Promise.all([
    !useMockApi ? http.get<OverviewFigures>(routes.studioOverview, { realm: "admin", signal }) : mockApi(seededFigures, 150, signal),
    listTitles({ signal }),
    listStudioCampaigns({ signal }),
    listEnquiries({ signal }),
    listOrganiserRequests({ signal }),
  ]);

  const streaming = {
    total: titles.length,
    published: titles.filter((t) => t.publishStatus === "published").length,
    inPipeline: titles.filter((t) => ["uploading", "processing"].includes(t.video.status)).length,
    failed: titles.filter((t) => t.video?.status === "failed"),
    draftsWithoutVideo: titles.filter((t) => t.publishStatus === "draft" && (t.video?.status ?? "none") === "none"),
    views: titles.reduce((s, t) => s + (t.views ?? 0), 0),
    topTitles: [...titles].sort((a, b) => (b.views ?? 0) - (a.views ?? 0)).slice(0, 5),
  };

  const academy = { upcomingClasses: [] };

  // The same figures Voting shows: published campaigns whose dates say they're open.
  const live = campaigns.filter((c) => c.publishStatus === "published" && c.status === "ongoing");
  const voting = {
    live,
    totalVotes: campaigns.reduce((s, c) => s + c.totalVotes, 0),
    revenueUGX: campaigns.reduce((s, c) => s + c.revenueUGX, 0),
  };

  return {
    revenue: figures.revenue,
    members: figures.members,
    queues: {
      payoutsDue: figures.queues.payoutsDue,
      maintenanceDue: figures.queues.maintenanceDue,
      organisersPending: requests.filter((r) => r.status === "pending").length,
      campaignsPendingReview: campaigns.filter((c) => c.publishStatus === "draft").length,
      enquiriesUnread: enquiries.filter((e) => !e.read).length,
    },
    streaming,
    academy,
    voting,
    recentActivity: figures.recentActivity,
    recentInquiries: enquiries.slice(0, 4),
  };
}
