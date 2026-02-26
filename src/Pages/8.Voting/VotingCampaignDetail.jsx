import React, { useState } from "react";
import { useParams, NavLink } from "react-router-dom";
import { Icon } from "@iconify/react";
import PremiumVoteModal from "./PremiumVoteModal";

// Mock Data for a single campaign participants
const mockLeaderboard = [
  {
    id: "T101",
    publicName: "Elena R.",
    votes: 4520,
    image:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400",
    trend: "up",
  },
  {
    id: "T102",
    publicName: "Marcus J.",
    votes: 4100,
    image:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=400",
    trend: "same",
  },
  {
    id: "T103",
    publicName: "Sarah K.",
    votes: 3850,
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400",
    trend: "down",
  },
  {
    id: "T104",
    publicName: "David O.",
    votes: 2030,
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400",
    trend: "up",
  },
];

const VotingCampaignDetail = () => {
  const { campaignId } = useParams();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTalent, setSelectedTalent] = useState(null);

  const handleBoostClick = (talent) => {
    setSelectedTalent(talent);
    setIsModalOpen(true);
  };

  return (
    <div className="w-full min-h-screen bg-surface-primary text-text-primary font-sans pt-24 pb-24 relative z-0 overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute inset-0 z-[-1] overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[400px] h-[400px] bg-[#f67d12]/10 rounded-full blur-[100px]"></div>
      </div>

      <div className="w-full max-w-5xl mx-auto px-[5%] flex flex-col items-center">
        {/* Navigation & Header */}
        <div className="w-full flex flex-col mb-12 border-b border-[#1E293B] pb-8">
          <NavLink
            to="/voting"
            className="flex items-center gap-2 text-[#64748B] hover:text-[#f67d12] text-xs font-bold uppercase tracking-widest mb-6 transition-colors w-fit"
          >
            <Icon icon="mdi:arrow-left" className="w-4 h-4" />
            <span>All Campaigns</span>
          </NavLink>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse"></div>
                <span className="text-[#22C55E] text-xs font-bold uppercase tracking-widest drop-shadow-[0_0_8px_rgba(34,197,94,0.5)]">
                  Event Live
                </span>
              </div>
              <h1 className="text-3xl md:text-5xl font-serif font-bold tracking-wide">
                Rising Star Challenge
              </h1>
            </div>

            <div className="flex flex-col items-start md:items-end p-4 bg-[#0F172A] border border-[#1E293B] rounded-2xl">
              <span className="text-[#64748B] text-xs font-bold uppercase tracking-widest mb-1">
                Time Remaining
              </span>
              <span className="text-xl font-bold font-mono text-[#F8FAFC]">
                14d : 08h : 22m
              </span>
            </div>
          </div>
        </div>

        {/* Leaderboard Grid */}
        <div className="w-full flex flex-col gap-6 relative z-10">
          {mockLeaderboard.map((talent, index) => (
            <div
              key={talent.id}
              className={`w-full flex flex-col md:flex-row items-center gap-6 p-6 bg-[#0F172A]/60 backdrop-blur-xl border border-[#1E293B] rounded-4xl shadow-lg hover:bg-[#1E293B]/60 transition-colors duration-300 ${index === 0 ? "border-[#f67d12]/30 bg-linear-to-r from-[#f67d12]/5 to-transparent" : ""}`}
            >
              {/* Rank Banner */}
              <div className="w-full md:w-auto flex items-center justify-between md:justify-center shrink-0">
                <div className="flex flex-col items-center justify-center w-12 md:w-16">
                  <span
                    className={`font-serif font-bold ${index === 0 ? "text-4xl text-[#f67d12]" : "text-3xl text-[#64748B]"}`}
                  >
                    #{index + 1}
                  </span>
                  {talent.trend === "up" && (
                    <Icon
                      icon="mdi:trending-up"
                      className="text-[#22C55E] w-4 h-4 mt-1"
                    />
                  )}
                  {talent.trend === "down" && (
                    <Icon
                      icon="mdi:trending-down"
                      className="text-red-500 w-4 h-4 mt-1"
                    />
                  )}
                  {talent.trend === "same" && (
                    <Icon
                      icon="mdi:minus"
                      className="text-[#94A3B8] w-4 h-4 mt-1"
                    />
                  )}
                </div>
              </div>

              {/* Actor Identity */}
              <div className="flex items-center gap-6 flex-1 w-full relative">
                <div className="relative w-16 h-16 md:w-20 md:h-20 shrink-0">
                  {index === 0 && (
                    <div className="absolute -inset-1 bg-[#f67d12] rounded-full blur-md opacity-30"></div>
                  )}
                  <div
                    className={`relative w-full h-full rounded-full overflow-hidden border-2 ${index === 0 ? "border-[#f67d12]" : "border-[#1E293B]"}`}
                  >
                    <img
                      src={talent.image}
                      alt="Talent"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div className="flex flex-col">
                  <h3 className="text-xl md:text-2xl font-bold font-serif">
                    {talent.publicName}
                  </h3>
                  <span className="text-[#64748B] text-xs uppercase tracking-widest">
                    {talent.id}
                  </span>
                </div>
              </div>

              {/* Vote Count & Action */}
              <div className="flex items-center justify-between w-full md:w-auto gap-8 shrink-0 border-t border-[#1E293B] md:border-t-0 pt-6 md:pt-0">
                <div className="flex flex-col items-start md:items-end">
                  <span className="text-[#64748B] text-xs font-bold uppercase tracking-widest mb-1">
                    Current Votes
                  </span>
                  <span className="text-2xl font-bold text-[#F8FAFC]">
                    {talent.votes.toLocaleString()}
                  </span>
                </div>

                <button
                  onClick={() => handleBoostClick(talent)}
                  className="flex items-center cursor-pointer gap-2 bg-[#f67d12]/10 hover:bg-[#f67d12] text-[#f67d12] hover:text-black border border-[#f67d12]/30 hover:border-[#f67d12] px-6 py-3 rounded-full font-bold text-xs tracking-widest uppercase transition-all duration-300 shadow-[0_0_15px_rgba(246,125,18,0.2)] hover:shadow-[0_0_20px_rgba(246,125,18,0.5)] transform hover:-translate-y-0.5"
                >
                  <Icon icon="mdi:lightning-bolt" className="w-4 h-4" />
                  <span>Boost</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <PremiumVoteModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        talent={selectedTalent}
      />
    </div>
  );
};

export default VotingCampaignDetail;
