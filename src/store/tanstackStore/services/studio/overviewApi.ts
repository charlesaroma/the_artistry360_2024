/* Studio Overview Service */
import { mockApi } from "@/store/tanstackStore/services/api/mock";
import { listLiveClasses } from "@/store/tanstackStore/services/academy/liveClassesApi";
import { listTitles } from "@/store/tanstackStore/services/streaming/titlesApi";
import { listStudioCampaigns } from "@/store/tanstackStore/services/voting/studioCampaignsApi";
import type { RequestOptions } from "@/store/tanstackStore/services/api/types";
import { members, queues, recentActivity, recentInquiries, revenueByMonth } from "@/data/studioOverview";

/**
 * One call for the whole Overview. Money, members and approval queues are
 * seeds until the backend's analytics module exists; streaming and voting are
 * computed from the same services the Studio edits, so they are always true.
 */
export async function getOverview({ signal }: RequestOptions = {}) {
  const [titles, liveClasses, campaigns] = await Promise.all([
    listTitles({ signal }),
    listLiveClasses({ signal }),
    listStudioCampaigns({ signal }),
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

  const live = campaigns.filter((c) => c.status === "Live");
  const voting = {
    live,
    totalVotes: campaigns.reduce((s, c) => s + (c.votes ?? 0), 0),
  };

  const thisMonth = revenueByMonth.at(-1);
  const lastMonth = revenueByMonth.at(-2);
  const sum = (m: (typeof revenueByMonth)[number] | undefined) => (m ? m.subscriptions + m.payPerView + m.votes : 0);

  return mockApi(() => ({
    revenue: { months: revenueByMonth, thisMonth: sum(thisMonth), lastMonth: sum(lastMonth) },
    members,
    queues,
    streaming,
    academy,
    voting,
    recentActivity,
    recentInquiries,
  }), 150, signal);
}
