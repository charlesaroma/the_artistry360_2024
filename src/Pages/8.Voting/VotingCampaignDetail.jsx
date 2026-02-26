import React, { useState } from "react";
import { useParams, NavLink } from "react-router-dom";
import { Icon } from "@iconify/react";
import PremiumVoteModal from "./PremiumVoteModal";

// ─── Mock Leaderboard Data ───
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

  // Max votes for progress bar
  const maxVotes = Math.max(...mockLeaderboard.map((t) => t.votes));

  return (
    <div className="w-full min-h-screen bg-surface-primary text-text-primary font-sans pt-24 pb-24 relative z-0 overflow-hidden">
      {/* ─── Background ─── */}
      <div className="absolute inset-0 z-[-1] overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[400px] h-[400px] bg-brand/8 rounded-full blur-[100px]"></div>
      </div>

      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col z-10">
        {/* ─── Navigation & Header ─── */}
        <div className="w-full flex flex-col mb-10 border-b border-border-default pb-6">
          <NavLink
            to="/voting"
            className="flex items-center gap-2 text-text-muted hover:text-brand text-xs font-bold uppercase tracking-widest mb-5 transition-colors w-fit cursor-pointer"
            style={{ textDecoration: "none" }}
          >
            <Icon icon="mdi:arrow-left" className="w-4 h-4" />
            <span>All Campaigns</span>
          </NavLink>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-success animate-pulse"></div>
                <span className="text-success text-[11px] font-bold uppercase tracking-widest">
                  Event Live
                </span>
              </div>
              <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight">
                Rising Star Challenge
              </h1>
            </div>

            <div className="flex items-center gap-3 px-4 py-3 bg-surface-card border border-border-default rounded-xl">
              <Icon
                icon="mdi:clock-outline"
                className="w-4 h-4 text-text-muted"
              />
              <div className="flex flex-col">
                <span className="text-text-muted text-[10px] font-bold uppercase tracking-widest">
                  Time Left
                </span>
                <span className="text-sm font-bold font-mono text-text-primary">
                  14d : 08h : 22m
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ─── Leaderboard ─── */}
        <div className="w-full flex flex-col gap-3">
          {mockLeaderboard.map((talent, index) => (
            <div
              key={talent.id}
              className={`w-full flex items-center gap-4 p-4 bg-surface-card/60 backdrop-blur-sm border rounded-xl shadow-sm hover:bg-surface-card transition-all duration-200 ${
                index === 0
                  ? "border-brand/30 bg-linear-to-r from-brand/5 to-transparent"
                  : "border-border-default"
              }`}
            >
              {/* ─── Rank ─── */}
              <div className="w-10 shrink-0 flex flex-col items-center">
                <span
                  className={`font-bold text-lg ${
                    index === 0 ? "text-brand" : "text-text-muted"
                  }`}
                >
                  #{index + 1}
                </span>
                {talent.trend === "up" && (
                  <Icon
                    icon="mdi:trending-up"
                    className="w-3.5 h-3.5 text-success"
                  />
                )}
                {talent.trend === "down" && (
                  <Icon
                    icon="mdi:trending-down"
                    className="w-3.5 h-3.5 text-red-500"
                  />
                )}
                {talent.trend === "same" && (
                  <Icon
                    icon="mdi:minus"
                    className="w-3.5 h-3.5 text-text-muted"
                  />
                )}
              </div>

              {/* ─── Avatar ─── */}
              <div className="relative w-12 h-12 shrink-0">
                {index === 0 && (
                  <div className="absolute -inset-0.5 bg-brand rounded-full blur-sm opacity-30"></div>
                )}
                <div
                  className={`relative w-full h-full rounded-full overflow-hidden border-2 ${
                    index === 0 ? "border-brand" : "border-border-default"
                  }`}
                >
                  <img
                    src={talent.image}
                    alt={talent.publicName}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* ─── Name + ID ─── */}
              <div className="flex flex-col flex-1 min-w-0">
                <h3 className="text-sm md:text-base font-bold truncate">
                  {talent.publicName}
                </h3>
                <span className="text-text-muted text-[11px] uppercase tracking-widest">
                  {talent.id}
                </span>
              </div>

              {/* ─── Vote Progress Bar (desktop) ─── */}
              <div className="hidden md:flex items-center gap-3 flex-1 max-w-xs">
                <div className="flex-1 h-2 bg-surface-primary rounded-full overflow-hidden border border-border-default">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      index === 0 ? "bg-brand" : "bg-text-muted/40"
                    }`}
                    style={{ width: `${(talent.votes / maxVotes) * 100}%` }}
                  ></div>
                </div>
                <span className="text-sm font-bold text-text-primary shrink-0 w-14 text-right">
                  {talent.votes.toLocaleString()}
                </span>
              </div>

              {/* ─── Vote count (mobile) ─── */}
              <span className="md:hidden text-sm font-bold text-text-primary">
                {talent.votes.toLocaleString()}
              </span>

              {/* ─── Boost Button ─── */}
              <button
                onClick={() => handleBoostClick(talent)}
                className="flex items-center gap-1.5 bg-brand/10 hover:bg-brand text-brand hover:text-surface-primary border border-brand/30 hover:border-brand px-4 py-2 rounded-full font-bold text-[11px] tracking-widest uppercase transition-all duration-200 cursor-pointer shadow-sm hover:shadow-[0_0_15px_rgba(246,125,18,0.4)] shrink-0"
              >
                <Icon icon="mdi:lightning-bolt" className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Boost</span>
              </button>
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
