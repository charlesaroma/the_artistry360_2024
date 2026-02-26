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
    <div className="w-full min-h-screen bg-[#020617] text-[#F8FAFC] font-sans pt-[12vh] pb-24 relative z-0">
      {/* Background ambient lighting */}
      <div className="absolute inset-0 z-[-1] overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-[#f67d12]/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-0 left-1/4 w-[600px] h-[600px] bg-[#22C55E]/5 rounded-full blur-[150px]"></div>
      </div>

      <div className="w-full max-w-7xl mx-auto px-[5%] flex flex-col items-center">
        {/* Header */}
        <div className="w-full flex flex-col items-center text-center mb-16">
          <p className="text-[#f67d12] text-xs font-bold tracking-widest uppercase mb-3">
            Community Choice
          </p>
          <h1 className="text-4xl md:text-6xl font-serif font-bold tracking-wide mb-6">
            Active{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-[#f67d12] to-yellow-500">
              Campaigns
            </span>
          </h1>
          <p className="text-[#94A3B8] max-w-2xl text-sm md:text-base leading-relaxed">
            Support our emerging fresh faces. Cast your daily free votes or
            purchase premium boosts to push your favorite talent to the top of
            the leaderboard.
          </p>
        </div>

        {/* Bento Grid: Active Campaigns */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-8 mb-24">
          {activeCampaigns.map((camp) => (
            <div
              key={camp.id}
              className="group relative flex flex-col bg-[#0F172A]/80 backdrop-blur-xl border border-[#1E293B] rounded-3xl overflow-hidden shadow-[0_8px_30px_rgba(0,0,0,0.5)] transform hover:-translate-y-1 hover:border-[#f67d12]/50 transition-all duration-300 cursor-pointer"
            >
              {/* Campaign Image */}
              <div className="w-full h-64 overflow-hidden relative border-b border-[#1E293B]">
                <img
                  src={camp.image}
                  alt={camp.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-[#0F172A] to-transparent"></div>

                {/* Live Badge */}
                <div className="absolute top-6 left-6 px-3 py-1 bg-[#22C55E]/20 border border-[#22C55E]/50 rounded-full flex items-center gap-2 backdrop-blur-md">
                  <div className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse"></div>
                  <span className="text-[#22C55E] text-xs font-bold uppercase tracking-widest">
                    Live
                  </span>
                </div>
              </div>

              {/* Data Panel */}
              <div className="p-8 flex flex-col flex-1">
                <h3 className="text-2xl font-bold font-serif mb-3 tracking-wide">
                  {camp.title}
                </h3>
                <p className="text-[#94A3B8] text-sm mb-8 leading-relaxed flex-1">
                  {camp.description}
                </p>

                <div className="w-full flex items-end justify-between mt-auto">
                  <div className="flex flex-col gap-1">
                    <span className="text-[#64748B] text-xs font-bold uppercase tracking-widest">
                      Total Votes
                    </span>
                    <span className="text-xl font-bold text-[#F8FAFC]">
                      {camp.totalVotes.toLocaleString()}
                    </span>
                  </div>

                  <NavLink
                    to={`/voting/${camp.id}`}
                    className="flex items-center justify-center gap-2 bg-linear-to-r from-[#1E293B] to-[#0F172A] hover:from-[#f67d12] hover:to-[#ff9e44] text-[#F8FAFC] hover:text-[#000000] border border-[#1E293B] hover:border-[#f67d12] px-6 py-3 rounded-full font-bold text-xs tracking-widest uppercase transition-all duration-300 shadow-lg"
                  >
                    <span>View Leaderboard</span>
                    <Icon icon="mdi:arrow-right" className="w-4 h-4" />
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
