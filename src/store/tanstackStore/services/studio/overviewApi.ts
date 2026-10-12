/* Studio Overview Service */
import { mockApi } from "../api/mock";
import { listLiveClasses } from "../academy/liveClassesApi";
import { listTitles } from "../streaming/titlesApi";
import { listStudioCampaigns } from "../voting/studioCampaignsApi";
import type { RequestOptions } from "../api/types";
import { listEnquiries } from "../contact/contactApi";
import { listOrganiserRequests } from "../voting/organisersApi";
import { members, queues, recentActivity, revenueByMonth } from "@/data/studioOverview";

/**
 * One call for the whole Overview. Money, members and payouts are seeds until
 * the backend's analytics module exists. Streaming, voting, enquiries and the
 * approval queues are computed from the same services the Studio edits, so
 * they are always true.
 */
export async function getOverview({ signal }: RequestOptions = {}) {
  const [titles, liveClasses, campaigns, enquiries, requests] = await Promise.all([
    listTitles({ signal }),
    listLiveClasses({ signal }),
    listStudioCampaigns({ signal }),
    listEnquiries({ signal }),
    listOrganiserRequests({ signal }),
  ]);
  const now = Date.now();

  const streaming = {
    total: titles.length,
    published: titles.filter((t) => t.publishStatus === "published").length,
    inPipeline: titles.filter((t) => ["uploading", "processing"].includes(t.video.status)).length,
    failed: titles.filter((t) => t.video?.status === "failed"),
    draftsWithoutVideo: titles.filter((t) => t.publishStatus === "draft" && (t.video?.status ?? "none") === "none"),
    views: titles.reduce((s, t) => s + (t.views ?? 0), 0),
    topTitles: [...titles].sort((a, b) => (b.views ?? 0) - (a.views ?? 0)).slice(0, 5),
  };

  const academy = { upcomingClasses: liveClasses.filter((c) => new Date(c.startsAt).getTime() > now).slice(0, 4) };

  // The same figures Voting shows: published campaigns whose dates say they're open.
  const live = campaigns.filter((c) => c.publishStatus === "published" && c.status === "ongoing");
  const voting = {
    live,
    totalVotes: campaigns.reduce((s, c) => s + c.totalVotes, 0),
    revenueUGX: campaigns.reduce((s, c) => s + c.revenueUGX, 0),
  };

  const thisMonth = revenueByMonth.at(-1);
  const lastMonth = revenueByMonth.at(-2);
  const sum = (m: (typeof revenueByMonth)[number] | undefined) => (m ? m.subscriptions + m.payPerView + m.votes : 0);

  return mockApi(() => ({
    revenue: { months: revenueByMonth, thisMonth: sum(thisMonth), lastMonth: sum(lastMonth) },
    members,
    queues: {
      ...queues, // payouts: until the payments module exists
      organisersPending: requests.filter((r) => r.status === "pending").length,
      campaignsPendingReview: campaigns.filter((c) => c.publishStatus === "draft").length,
      enquiriesUnread: enquiries.filter((e) => !e.read).length,
    },
    streaming,
    academy,
    voting,
    recentActivity,
    recentInquiries: enquiries.slice(0, 4),
  }), 150, signal);
}
