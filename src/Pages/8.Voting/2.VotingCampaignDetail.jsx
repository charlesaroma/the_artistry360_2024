import React, { useState, useMemo } from "react";
import { useParams, NavLink } from "react-router-dom";
import { Icon } from "@iconify/react";
import PremiumVoteModal from "./3.PremiumVoteModal";
import { profilesData } from "../5.Profiles/ProfilesData";

// ─── Shared Campaign Data (matching VotingEventsList) ───
const campaigns = [
  {
    id: "camp_001",
    title: "Rising Star: Monologue Challenge",
    description:
      "Vote for the most captivating dramatic monologue performance of the Spring cohort.",
    endDate: "2026-03-15",
  },
  {
    id: "camp_002",
    title: "Commercial Face of 2026",
    description:
      "Who has the best commercial appeal? Cast your vote for the brand ambassador of the year.",
    endDate: "2026-04-01",
  },
  {
    id: "camp_003",
    title: "Best Ensemble Performance",
    description:
      "Vote for the group that delivered the strongest chemistry and stage presence this quarter.",
    endDate: "2026-04-20",
  },
  {
    id: "camp_004",
    title: "Kings & Queens: Film in High School",
    description:
      "A groundbreaking initiative to introduce film production and acting into high schools.",
    endDate: "2026-05-10",
  },
];

const VotingCampaignDetail = () => {
  const { campaignId } = useParams();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTalent, setSelectedTalent] = useState(null);

  // Find current campaign
  const currentCampaign =
    campaigns.find((c) => c.id === campaignId) || campaigns[0];

  // Derive leaderboard from real profile data
  const leaderboard = useMemo(() => {
    // Deterministic seed from campaignId to avoid flickering on re-renders
    const seed = campaignId ? campaignId.charCodeAt(campaignId.length - 1) : 0;
    const talents = profilesData.slice(0, 6).map((p, idx) => ({
      id: p.id,
      talentId: p.talentId,
      publicName: p.firstName,
      votes: 15000 - idx * 2400 + ((seed * (idx + 1) * 37) % 500),
      image: p.profileImg,
      trend: idx === 0 ? "up" : idx === 2 ? "down" : "same",
    }));
    return talents.sort((a, b) => b.votes - a.votes);
  }, [campaignId]);

  const handleBoostClick = (talent) => {
    setSelectedTalent(talent);
    setIsModalOpen(true);
  };

  const maxVotes = Math.max(...leaderboard.map((t) => t.votes));

  // Helper: days remaining
  const getTimeLeft = (dateStr) => {
    const diff = new Date(dateStr) - new Date();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    return `${days}d : ${hours}h : ${mins}m`;
  };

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
                <div className="w-2 h-2 rounded-full bg-success animate-pulse shadow-[0_0_8px_rgba(74,222,128,0.5)]"></div>
                <span className="text-success text-[11px] font-bold uppercase tracking-widest">
                  Live Event
                </span>
              </div>
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-serif font-extrabold tracking-tight italic">
                {currentCampaign.title}
              </h1>
              <p className="text-text-secondary text-sm mt-1 max-w-2xl">
                {currentCampaign.description}
              </p>
            </div>

            <div className="flex items-center gap-3 px-4 py-3 bg-surface-card border border-border-default rounded-xl shrink-0">
              <Icon icon="mdi:clock-outline" className="w-4 h-4 text-brand" />
              <div className="flex flex-col">
                <span className="text-text-muted text-[10px] font-bold uppercase tracking-widest">
                  Voting Ends In
                </span>
                <span className="text-sm font-bold font-mono text-text-primary">
                  {getTimeLeft(currentCampaign.endDate)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ─── Leaderboard ─── */}
        <div className="w-full flex flex-col gap-3">
          {leaderboard.map((talent, index) => (
            <div
              key={talent.id}
              className={`w-full flex items-center gap-4 p-3 md:p-4 bg-surface-card/60 backdrop-blur-sm border rounded-xl shadow-sm hover:bg-surface-card transition-all duration-300 ${
                index === 0
                  ? "border-brand/30 bg-linear-to-r from-brand/5 to-transparent"
                  : "border-border-default"
              }`}
            >
              {/* ─── Rank ─── */}
              <div className="w-10 shrink-0 flex flex-col items-center">
                <span
                  className={`font-bold text-lg md:text-xl font-serif italic ${
                    index === 0 ? "text-brand" : "text-text-muted"
                  }`}
                >
                  #{index + 1}
                </span>
                {talent.trend === "up" && (
                  <Icon
                    icon="mdi:trending-up"
                    className="w-4 h-4 text-success"
                  />
                )}
                {talent.trend === "down" && (
                  <Icon
                    icon="mdi:trending-down"
                    className="w-4 h-4 text-danger"
                  />
                )}
                {talent.trend === "same" && (
                  <Icon
                    icon="mdi:minus"
                    className="w-4 h-4 text-text-muted opacity-40"
                  />
                )}
              </div>

              {/* ─── Avatar ─── */}
              <div className="relative w-12 h-12 md:w-14 md:h-14 shrink-0">
                {index === 0 && (
                  <div className="absolute -inset-1 bg-brand rounded-full blur-md opacity-25 animate-pulse"></div>
                )}
                <div
                  className={`relative w-full h-full rounded-full overflow-hidden border-2 transition-all duration-500 ${
                    index === 0
                      ? "border-brand scale-110"
                      : "border-border-default hover:border-text-muted"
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
              <div className="flex flex-col flex-1 min-w-0 ml-1">
                <h3 className="text-sm md:text-base font-bold truncate text-text-primary tracking-tight">
                  {talent.publicName}
                </h3>
                <span className="text-text-muted text-[10px] md:text-[11px] font-bold uppercase tracking-widest opacity-80">
                  {talent.talentId}
                </span>
              </div>

              {/* ─── Vote Progress Bar (desktop) ─── */}
              <div className="hidden lg:flex items-center gap-4 flex-1 max-w-sm">
                <div className="flex-1 h-1.5 bg-surface-primary rounded-full overflow-hidden border border-border-default">
                  <div
                    className={`h-full rounded-full transition-all duration-1000 ease-out ${
                      index === 0
                        ? "bg-brand shadow-[0_0_10px_rgba(246,125,18,0.4)]"
                        : "bg-text-muted/30"
                    }`}
                    style={{ width: `${(talent.votes / maxVotes) * 100}%` }}
                  ></div>
                </div>
                <span className="text-sm font-bold font-mono text-text-primary shrink-0 w-16 text-right">
                  {talent.votes.toLocaleString()}
                </span>
              </div>

              {/* ─── Mobile Stats ─── */}
              <div className="flex lg:hidden flex-col items-end">
                <span className="text-sm font-bold font-mono text-text-primary">
                  {talent.votes.toLocaleString()}
                </span>
                <span className="text-[10px] text-text-muted font-bold uppercase tracking-widest">
                  Votes
                </span>
              </div>

              {/* ─── Boost Button ─── */}
              <button
                onClick={() => handleBoostClick(talent)}
                className="flex items-center justify-center gap-1.5 bg-brand/10 hover:bg-brand text-brand hover:text-surface-primary border border-brand/30 hover:border-brand px-3 md:px-5 py-2 md:py-2.5 rounded-full font-bold text-[10px] md:text-[11px] tracking-widest uppercase transition-all duration-300 cursor-pointer shadow-sm hover:shadow-[0_4px_15px_rgba(246,125,18,0.4)] shrink-0 ml-2"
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
