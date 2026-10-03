/* Voting Home — tabbed: Live / Upcoming / Finished */
import { useState } from "react";
import { Link } from "react-router-dom";

import FeaturedCampaign from "@/pages/6.voting/sections/FeaturedCampaign";
import HowVotingWorks from "@/pages/6.voting/sections/HowVotingWorks";
import RunCampaignCTA from "@/pages/6.voting/sections/RunCampaignCTA";
import CampaignCard from "@/pages/6.voting/sections/campaignList/CampaignCard";
import { useCampaigns } from "@/store/tanstackStore/queries/site";
import { cn } from "@/utils/cn";
import Icon from "@/components/ui/Icon";
import { ArchiveX, CalendarClock, History, Radio } from "lucide-react";

const TABS = [
  { id: "live",     label: "Live Now",  icon: Radio,         dot: "bg-success animate-pulse" },
  { id: "upcoming", label: "Upcoming",  icon: CalendarClock, dot: "bg-info" },
  { id: "finished", label: "Finished",  icon: History,       dot: "bg-text-muted" },
];

function EmptyState({ icon, label }) {
  return (
    <div className="col-span-full flex flex-col items-center gap-3 py-20 text-text-muted">
      <Icon icon={icon} className="h-10 w-10 opacity-40" />
      <p className="text-sm font-bold uppercase tracking-widest">{label}</p>
    </div>
  );
}

/**
 * Voting home: featured campaign at the top, then three tabs (Live / Upcoming /
 * Finished) so visitors can browse without leaving the page.
 */
export default function VotingPage() {
  const [activeTab, setActiveTab] = useState("live");
  const { data: campaigns = [] } = useCampaigns();

  const live     = campaigns.filter((c) => c.status === "ongoing").sort((a, b) => new Date(a.endDate) - new Date(b.endDate));
  const upcoming = campaigns.filter((c) => c.status === "upcoming").sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
  const finished = campaigns.filter((c) => c.status === "finished");

  const featured = live.find((c) => c.featured) ?? [...live].sort((a, b) => (b.totalVotes ?? 0) - (a.totalVotes ?? 0))[0];
  const liveOthers = live.filter((c) => c !== featured);

  const tabCampaigns = { live: liveOthers, upcoming, finished };
  const tabEmpty     = { live: ArchiveX,    upcoming: CalendarClock, finished: History };
  const tabEmptyMsg  = { live: "No live campaigns right now", upcoming: "No upcoming campaigns", finished: "No finished campaigns yet" };

  return (
    <div className="page-top section-b relative w-full">
      <div className="shell flex flex-col gap-[clamp(2rem,4vw,3.5rem)]">

        {/* ── Page header — compact, campaigns lead ── */}
        <header className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h1 className="text-heading font-bold text-text-primary">Voting</h1>
          <p className="text-small text-text-muted">One free vote a day · support your favourites</p>
        </header>

        {/* ── Featured ── */}
        {featured && <FeaturedCampaign campaign={featured} />}

        {/* ── Tabbed sections ── */}
        <section aria-labelledby="campaigns-heading">
          <h2 id="campaigns-heading" className="sr-only">All campaigns</h2>

          {/* Tab bar */}
          <div
            role="tablist"
            aria-label="Campaign status"
            className="mb-8 flex items-center gap-1 rounded-full bg-surface-card/60 p-1 ring-1 ring-white/8 w-fit"
          >
            {TABS.map((tab) => {
              const count = tab.id === "live" ? live.length : tab.id === "upcoming" ? upcoming.length : finished.length;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  id={`tab-${tab.id}`}
                  aria-selected={activeTab === tab.id}
                  aria-controls={`panel-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "relative inline-flex min-h-10 items-center gap-2 rounded-full px-5 text-xs font-bold uppercase tracking-[0.12em] transition-all duration-200",
                    activeTab === tab.id
                      ? "bg-brand text-black shadow-[0_2px_12px_color-mix(in_oklab,var(--color-brand)_35%,transparent)]"
                      : "text-text-secondary hover:text-text-primary hover:bg-white/6",
                  )}
                >
                  <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", tab.dot)} aria-hidden="true" />
                  {tab.label}
                  {count > 0 && (
                    <span className={cn(
                      "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold",
                      activeTab === tab.id ? "bg-black/20 text-black" : "bg-white/10 text-text-muted",
                    )}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Tab panels */}
          {TABS.map((tab) => (
            <div
              key={tab.id}
              role="tabpanel"
              id={`panel-${tab.id}`}
              aria-labelledby={`tab-${tab.id}`}
              hidden={activeTab !== tab.id}
            >
              {activeTab === tab.id && (
                <>
                  <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                    {tabCampaigns[tab.id].map((c) => (
                      <CampaignCard key={c.id} campaign={c} />
                    ))}
                    {tabCampaigns[tab.id].length === 0 && (
                      <EmptyState icon={tabEmpty[tab.id]} label={tabEmptyMsg[tab.id]} />
                    )}
                  </div>

                  {/* See all link — only for finished (large archive) */}
                  {tab.id === "finished" && finished.length > 0 && (
                    <div className="mt-8 flex justify-center">
                      <Link
                        to="/voting/finished"
                        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white/6 px-6 text-xs font-bold uppercase tracking-widest text-text-secondary ring-1 ring-white/10 transition-colors hover:bg-white/10 hover:text-text-primary"
                      >
                        View all past campaigns
                      </Link>
                    </div>
                  )}
                </>
              )}
            </div>
          ))}
        </section>

        <HowVotingWorks />
        <RunCampaignCTA />
      </div>
    </div>
  );
}
