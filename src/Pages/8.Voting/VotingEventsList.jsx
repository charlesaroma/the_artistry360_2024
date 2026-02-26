import React from "react";
import { NavLink } from "react-router-dom";
import { Icon } from "@iconify/react";

// Mock Data for Voting Campaigns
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
];

const pastCampaigns = [
  {
    id: "camp_prev_01",
    title: "Winter Showcase Leads",
    winner: "T3001",
    winnerName: "Elias Vance",
  },
];

const VotingEventsList = () => {
  return (
    <div className="w-full min-h-screen bg-surface-primary text-text-primary font-sans pt-[12vh] pb-24 relative z-0 overflow-hidden">
      {/* ─── Background Ambient Lighting ─── */}
      <div className="absolute inset-0 z-[-1] overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-brand/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-0 left-1/4 w-[600px] h-[600px] bg-green-500/5 rounded-full blur-[150px]"></div>
      </div>

      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center">
        {/* ─── Header ─── */}
        <div className="w-full flex flex-col items-center text-center mb-16">
          <div className="flex items-center gap-3 mb-3">
            <span className="w-8 h-px bg-brand"></span>
            <p className="text-brand text-xs font-bold tracking-widest uppercase">
              Community Choice
            </p>
            <span className="w-8 h-px bg-brand"></span>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6">
            Active{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-brand to-brand-light">
              Campaigns
            </span>
          </h1>
          <p className="text-text-secondary max-w-2xl text-sm md:text-base leading-relaxed">
            Support our emerging fresh faces. Cast your daily free votes or
            purchase premium boosts to push your favorite talent to the top of
            the leaderboard.
          </p>
        </div>

        {/* ─── Bento Grid: Active Campaigns ─── */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-8 mb-24">
          {activeCampaigns.map((camp) => (
            <div
              key={camp.id}
              className="group relative flex flex-col bg-surface-card/80 backdrop-blur-xl border border-border-default rounded-3xl overflow-hidden shadow-2xl transform hover:-translate-y-2 hover:border-brand/50 hover:shadow-[0_20px_40px_rgba(246,125,18,0.15)] transition-all duration-500 cursor-pointer"
            >
              {/* Campaign Image */}
              <div className="w-full h-64 overflow-hidden relative border-b border-border-default">
                <img
                  src={camp.image}
                  alt={camp.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-surface-card to-transparent"></div>

                {/* Live Badge */}
                <div className="absolute top-6 left-6 px-4 py-1.5 bg-green-500/20 border border-green-500/50 rounded-full flex items-center gap-2 backdrop-blur-md shadow-lg">
                  <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse shadow-[0_0_10px_rgba(74,222,128,1)]"></div>
                  <span className="text-green-400 text-xs font-extrabold uppercase tracking-widest">
                    Live
                  </span>
                </div>
              </div>

              {/* Data Panel */}
              <div className="p-8 flex flex-col flex-1 relative z-10">
                <div className="absolute inset-0 bg-brand/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>

                <h3 className="text-2xl font-bold mb-3 tracking-wide text-text-primary group-hover:text-brand transition-colors duration-300">
                  {camp.title}
                </h3>
                <p className="text-text-secondary text-sm mb-8 leading-relaxed flex-1">
                  {camp.description}
                </p>

                <div className="w-full flex items-end justify-between mt-auto relative z-10">
                  <div className="flex flex-col gap-1">
                    <span className="text-text-disabled text-xs font-bold uppercase tracking-widest">
                      Total Votes
                    </span>
                    <span className="text-2xl font-black text-text-primary">
                      {camp.totalVotes.toLocaleString()}
                    </span>
                  </div>

                  <NavLink
                    to={`/voting/${camp.id}`}
                    className="flex items-center justify-center gap-3 bg-surface-secondary hover:bg-brand text-text-primary hover:text-surface-primary border border-border-default hover:border-brand px-6 py-3 rounded-full font-bold text-xs tracking-widest uppercase transition-all duration-300 shadow-lg group/btn"
                  >
                    <span>View Leaderboard</span>
                    <Icon
                      icon="mdi:arrow-right"
                      className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform duration-300"
                    />
                  </NavLink>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default VotingEventsList;
