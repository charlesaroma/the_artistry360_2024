import React from "react";
import { NavLink } from "react-router-dom";
import { Icon } from "@iconify/react";

// ─── Mock Data for Voting Campaigns ───
const activeCampaigns = [
  {
    id: "camp_001",
    title: "Rising Star: Monologue Challenge",
    description:
      "Vote for the most captivating dramatic monologue performance of the Spring cohort.",
    endDate: "2026-03-15",
    participants: 12,
    totalVotes: 14500,
    image:
      "https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?auto=format&fit=crop&q=80&w=800",
  },
  {
    id: "camp_002",
    title: "Commercial Face of 2026",
    description:
      "Who has the best commercial appeal? Cast your vote for the brand ambassador of the year.",
    endDate: "2026-04-01",
    participants: 8,
    totalVotes: 8900,
    image:
      "https://images.unsplash.com/photo-1516280440502-d27e2a9b3a0e?auto=format&fit=crop&q=80&w=800",
  },
  {
    id: "camp_003",
    title: "Best Ensemble Performance",
    description:
      "Vote for the group that delivered the strongest chemistry and stage presence this quarter.",
    endDate: "2026-04-20",
    participants: 6,
    totalVotes: 5200,
    image:
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=800",
  },
  {
    id: "camp_004",
    title: "Kings & Queens: Film in High School",
    description:
      "A groundbreaking initiative to introduce film production and acting into high schools. Vote for the best student-produced short film.",
    endDate: "2026-05-10",
    participants: 16,
    totalVotes: 3800,
    image:
      "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&q=80&w=800",
  },
];

const pastCampaigns = [
  {
    id: "camp_prev_01",
    title: "Winter Showcase Leads",
    winner: "T3001",
    totalVotes: 22400,
  },
  {
    id: "camp_prev_02",
    title: "Voice Acting Standout",
    winner: "T1042",
    totalVotes: 11800,
  },
];

const VotingEventsList = () => {
  // Helper: days remaining
  const daysLeft = (dateStr) => {
    const diff = new Date(dateStr) - new Date();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  };

  return (
    <div className="w-full min-h-screen bg-surface-primary text-text-primary font-sans pt-24 pb-24 relative z-0 overflow-hidden">
      {/* ─── Background Ambient Lighting ─── */}
      <div className="absolute inset-0 z-[-1] overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-brand/8 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-0 left-1/3 w-[400px] h-[400px] bg-brand/5 rounded-full blur-[100px]"></div>
      </div>

      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col z-10">
        {/* ─── Header ─── */}
        <div className="w-full flex flex-col items-center text-center mb-12">
          <div className="flex items-center gap-3 mb-3">
            <span className="w-8 h-px bg-brand"></span>
            <p className="text-brand text-xs font-bold tracking-widest uppercase">
              Community Choice
            </p>
            <span className="w-8 h-px bg-brand"></span>
          </div>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4">
            Active{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-brand to-brand-light">
              Campaigns
            </span>
          </h1>
          <p className="text-text-secondary max-w-lg text-sm leading-relaxed">
            Support emerging talent. Cast daily free votes or purchase premium
            boosts to push your favorites up the leaderboard.
          </p>
        </div>

        {/* ─── Active Campaigns Grid (3 cols on large) ─── */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 mb-20">
          {activeCampaigns.map((camp) => {
            const days = daysLeft(camp.endDate);
            return (
              <NavLink
                key={camp.id}
                to={`/voting/${camp.id}`}
                className="group relative flex flex-col bg-surface-card/70 backdrop-blur-sm border border-border-default rounded-2xl overflow-hidden shadow-lg hover:border-brand/40 hover:shadow-[0_12px_40px_rgba(246,125,18,0.12)] hover:-translate-y-1 transition-all duration-400 cursor-pointer"
                style={{ textDecoration: "none" }}
              >
                {/* ─── Campaign Image ─── */}
                <div className="w-full h-44 overflow-hidden relative">
                  <img
                    src={camp.image}
                    alt={camp.title}
                    className="w-full h-full object-cover brightness-[0.7] group-hover:brightness-90 group-hover:scale-105 transition-all duration-700"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-surface-card to-transparent"></div>

                  {/* Live Badge */}
                  <div className="absolute top-3 left-3 px-2.5 py-1 bg-success/20 border border-success/40 rounded-full flex items-center gap-1.5 backdrop-blur-sm">
                    <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse shadow-[0_0_8px_rgba(74,222,128,0.8)]"></div>
                    <span className="text-success text-[10px] font-bold uppercase tracking-widest">
                      Live
                    </span>
                  </div>

                  {/* Days Left Badge */}
                  <div className="absolute top-3 right-3 px-2.5 py-1 bg-surface-primary/60 backdrop-blur-sm border border-white/10 rounded-full">
                    <span className="text-text-secondary text-[10px] font-bold tracking-widest uppercase">
                      {days}d left
                    </span>
                  </div>
                </div>

                {/* ─── Data Panel ─── */}
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="text-base font-bold mb-2 tracking-wide text-text-primary group-hover:text-brand transition-colors duration-300 line-clamp-1">
                    {camp.title}
                  </h3>
                  <p className="text-text-secondary text-xs mb-5 leading-relaxed flex-1 line-clamp-2">
                    {camp.description}
                  </p>

                  {/* Stats Row */}
                  <div className="flex items-center justify-between border-t border-border-default pt-4">
                    <div className="flex items-center gap-4">
                      {/* Votes */}
                      <div className="flex items-center gap-1.5">
                        <Icon
                          icon="mdi:vote-outline"
                          className="w-3.5 h-3.5 text-brand"
                        />
                        <span className="text-text-primary text-sm font-bold">
                          {camp.totalVotes.toLocaleString()}
                        </span>
                      </div>
                      {/* Participants */}
                      <div className="flex items-center gap-1.5">
                        <Icon
                          icon="mdi:account-group"
                          className="w-3.5 h-3.5 text-text-muted"
                        />
                        <span className="text-text-secondary text-xs font-semibold">
                          {camp.participants}
                        </span>
                      </div>
                    </div>

                    {/* Arrow */}
                    <div className="w-8 h-8 rounded-full bg-surface-primary border border-border-default flex items-center justify-center group-hover:bg-brand group-hover:border-brand transition-colors duration-300">
                      <Icon
                        icon="mdi:arrow-right"
                        className="w-4 h-4 text-text-muted group-hover:text-surface-primary transition-colors duration-300"
                      />
                    </div>
                  </div>
                </div>
              </NavLink>
            );
          })}
        </div>

        {/* ─── Past Campaigns ─── */}
        <div className="w-full">
          <div className="flex items-center gap-3 mb-6">
            <span className="w-6 h-px bg-border-default"></span>
            <h2 className="text-text-primary text-xs font-bold uppercase tracking-widest">
              Past Campaigns
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {pastCampaigns.map((camp) => (
              <div
                key={camp.id}
                className="flex items-center justify-between p-4 bg-surface-card/50 border border-border-default rounded-xl hover:border-brand/30 transition-all duration-200"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-surface-primary border border-border-default flex items-center justify-center">
                    <Icon
                      icon="mdi:trophy-outline"
                      className="w-4 h-4 text-brand"
                    />
                  </div>
                  <div>
                    <h4 className="text-text-primary text-sm font-bold">
                      {camp.title}
                    </h4>
                    <span className="text-text-muted text-[11px]">
                      Winner: {camp.winner} · {camp.totalVotes.toLocaleString()}{" "}
                      votes
                    </span>
                  </div>
                </div>
                <Icon
                  icon="mdi:chevron-right"
                  className="w-4 h-4 text-text-muted"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VotingEventsList;
