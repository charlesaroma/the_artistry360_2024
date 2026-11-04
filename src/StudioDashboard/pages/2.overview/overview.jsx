/* Studio Overview */
import { useQuery } from "@tanstack/react-query";

import PageLoader from "@/components/ui/PageLoader";
import { overviewQueries } from "@/store/tanstackStore/queries/admin";
import ActivityFeed from "./sections/ActivityFeed";
import AttentionQueue from "./sections/AttentionQueue";
// import ClassesSnapshot from "./sections/ClassesSnapshot";
import KpiGrid from "./sections/KpiGrid";
import MostBooked from "./sections/MostBooked";
import OverviewHeader from "./sections/OverviewHeader";
import RecentEnquiries from "./sections/RecentEnquiries";
import RevenueChart from "./sections/RevenueChart";
import StreamingSnapshot from "./sections/StreamingSnapshot";
import VotingSnapshot from "./sections/VotingSnapshot";

/**
 * The analytics overview (MOU 3C): money, members, what needs a person, and
 * live snapshots of streaming and voting. One 24px rhythm between blocks.
 * Money (the Revenue tile and chart) shows for a Super Admin and Finance only.
 */
export default function StudioOverview() {
  const { data, isLoading } = useQuery(overviewQueries.summary());
  if (isLoading || !data) return <PageLoader className="min-h-[60vh]" />;

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      {/* Greeting and quick actions, then the headline figures. */}
      <OverviewHeader />
      <KpiGrid revenue={data.revenue} members={data.members} streaming={data.streaming} voting={data.voting} queues={data.queues} />

      {/* Revenue and Needs Attention. Roles that don't see money get the queue alone. */}
      {data.revenue ? (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="xl:col-span-2"><RevenueChart months={data.revenue.months} /></div>
          <AttentionQueue queues={data.queues} streaming={data.streaming} />
        </div>
      ) : (
        <AttentionQueue queues={data.queues} streaming={data.streaming} />
      )}

      {/* Snapshots: streaming and voting. Live classes are a later phase: with ClassesSnapshot back, make it lg:grid-cols-3. */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <StreamingSnapshot streaming={data.streaming} />
        {/* <ClassesSnapshot academy={data.academy} /> */}
        <VotingSnapshot voting={data.voting} />
      </div>

      {/* Enquiries and Most Booked */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <div className="xl:col-span-3"><RecentEnquiries items={data.recentInquiries} /></div>
        <div className="xl:col-span-2"><MostBooked /></div>
      </div>

      <ActivityFeed items={data.recentActivity} />
    </div>
  );
}
