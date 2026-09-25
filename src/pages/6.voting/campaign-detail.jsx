import { useState } from "react";
import { useParams, NavLink, Navigate } from "react-router-dom";

import { useCampaign } from "@/hooks/useSiteData";
import PageLoader from "@/components/ui/PageLoader";

// Detail Sub-Components
import VotingCountdown from "@/pages/6.voting/sections/campaignDetail/VotingCountdown";
import VotingInfoBanner from "@/pages/6.voting/sections/campaignDetail/VotingInfoBanner";
import ParticipantCard from "@/pages/6.voting/sections/campaignDetail/ParticipantCard";
import VoteModal from "@/pages/6.voting/sections/campaignDetail/VoteModal";

// Payment & Auth
import GoogleSignInPrompt from "@/pages/6.voting/sections/payment/GoogleSignInPrompt";
import BoostPaymentModal from "@/pages/6.voting/sections/payment/BoostPaymentModal";
import Icon from "@/components/ui/Icon";
import { ArrowLeft, Lock, Trophy, Users } from "lucide-react";

const VotingCampaignDetail = () => {
  const { campaignId } = useParams();

  const { data, isLoading } = useCampaign(campaignId);
  const campaign = data?.campaign;

  // State
  const [selectedParticipant, setSelectedParticipant] = useState(null);

  // Modals state
  const [showVoteModal, setShowVoteModal] = useState(false);
  const [showGoogleSignIn, setShowGoogleSignIn] = useState(false);
  const [showBoostModal, setShowBoostModal] = useState(false);

  if (isLoading) return <PageLoader />;
  if (!campaign) {
    return <Navigate to="/voting" replace />;
  }

  const sortedParticipants = data.participants;

  // Handlers
  const handleParticipantClick = (p) => {
    setSelectedParticipant(p);
    setShowVoteModal(true);
  };

  const handleFreeVoteClick = () => {
    setShowVoteModal(false);
    setShowGoogleSignIn(true);
  };

  const handleBoostClick = () => {
    setShowVoteModal(false);
    setShowBoostModal(true);
  };

  const processFreeVote = () => {
    setShowGoogleSignIn(false);
    alert(`Success! 1 free vote cast for ${selectedParticipant?.fullName}.`);
  };

  const isClosed = campaign.status === "finished";

  return (
    <div className="w-full min-h-screen bg-surface-primary relative flex flex-col pt-24 pb-24 z-0 overflow-hidden font-sans">
      {/* ─── Ambient Glows ─── */}
      <div className="absolute inset-0 w-full h-full z-[-1] overflow-hidden pointer-events-none">
        <img
          src={campaign.image}
          alt="Campaign Background"
          className="w-full h-full object-cover opacity-[0.05] mix-blend-screen blur-xl"
        />
        <div className="absolute inset-0 bg-linear-to-b from-surface-primary via-surface-primary/95 to-surface-secondary"></div>
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand/10 rounded-full blur-[150px]"></div>
      </div>

      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 z-10">
        {/* Back Button */}
        <NavLink
          to="/voting"
          className="flex items-center gap-2 text-text-muted hover:text-brand text-xs font-bold uppercase tracking-widest mb-10 transition-colors w-fit"
        >
          <Icon icon={ArrowLeft} className="w-4 h-4" />
          <span>Back to Campaigns</span>
        </NavLink>

        {/* ─── Header Section ─── */}
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-16 items-start lg:items-center mb-16">
          {/* Poster */}
          <div className="w-full lg:w-1/3 xl:w-1/4 rounded-2xl overflow-hidden shadow-2xl border border-border-default/50 relative">
            <img
              src={campaign.image}
              alt={campaign.title}
              className="w-full aspect-[4/5] object-cover"
            />
            {isClosed && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
                <div className="text-center">
                  <Icon
                    icon={Lock}
                    className="w-12 h-12 text-white/80 mx-auto mb-2"
                  />
                  <p className="text-white font-bold uppercase tracking-widest text-lg">
                    Ended
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Details */}
          <div className="w-full lg:w-2/3 xl:w-3/4 flex flex-col">
            <div className="flex flex-wrap gap-2 mb-4">
              <span className="px-3 py-1 bg-brand/20 border border-brand/40 text-brand rounded-full text-[10px] font-bold uppercase tracking-widest">
                {campaign.category}
              </span>
              <span className="px-3 py-1 bg-surface-elevated/80 border border-white/10 text-text-muted rounded-full text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5">
                <Icon icon={Users} className="w-3 h-3" />
                {campaign.participants} Contestants
              </span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white tracking-tight mb-6 leading-tight drop-shadow-lg">
              {campaign.title}
            </h1>

            <p className="text-text-secondary text-base lg:text-lg mb-8 max-w-3xl leading-relaxed">
              {campaign.description}
            </p>

            {/* Countdown Container */}
            {!isClosed && (
              <div className="p-6 md:p-8 rounded-3xl bg-surface-card/60 border border-border-default backdrop-blur-xl max-w-2xl relative overflow-hidden shadow-2xl">
                <div className="absolute inset-0 bg-linear-to-r from-brand/5 to-transparent"></div>
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                  <div className="flex flex-col">
                    <span className="text-text-muted text-[10px] font-bold uppercase tracking-widest mb-1">
                      Total Network Votes
                    </span>
                    <span className="text-4xl font-extrabold text-white font-mono flex items-center gap-2">
                      {campaign.totalVotes.toLocaleString()}
                    </span>
                  </div>

                  <VotingCountdown endDate={campaign.endDate} />
                </div>
              </div>
            )}

            {isClosed && campaign.winner && (
              <div className="p-6 md:p-8 rounded-3xl bg-amber-500/10 border border-amber-500/30 backdrop-blur-xl max-w-2xl">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-amber-500/20 flex items-center justify-center">
                    <Icon
                      icon={Trophy}
                      className="w-8 h-8 text-amber-500"
                    />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-amber-500 text-xs font-bold uppercase tracking-widest mb-1">
                      Official Winner
                    </span>
                    <span className="text-3xl font-extrabold text-white tracking-tight">
                      {campaign.winner}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ─── Voting Info Banner ─── */}
        {!isClosed && <VotingInfoBanner />}

        {/* ─── Participant Grid ─── */}
        <div className="flex items-center justify-between border-b border-border-default pb-4 mb-10 mt-10">
          <h2 className="text-2xl font-bold text-white tracking-wide">
            {isClosed ? "Final Standings" : "Live Leaderboard"}
          </h2>
          <span className="text-text-muted text-xs font-bold uppercase tracking-widest hidden sm:block">
            Ranked by total votes
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
          {sortedParticipants.map((p, index) => (
            <ParticipantCard
              key={p.id}
              participant={p}
              rank={index + 1}
              onClick={() => (isClosed ? null : handleParticipantClick(p))}
            />
          ))}
        </div>
      </div>

      {/* ─── Modals ─── */}
      {showVoteModal && (
        <VoteModal
          participant={selectedParticipant}
          campaign={campaign}
          onClose={() => setShowVoteModal(false)}
          onFreeVote={handleFreeVoteClick}
          onBoost={handleBoostClick}
        />
      )}

      {showGoogleSignIn && (
        <GoogleSignInPrompt
          isOpen={showGoogleSignIn}
          onClose={() => setShowGoogleSignIn(false)}
          onSignIn={processFreeVote}
        />
      )}

      {showBoostModal && (
        <BoostPaymentModal
          isOpen={showBoostModal}
          onClose={() => setShowBoostModal(false)}
          participant={selectedParticipant}
          campaign={campaign}
        />
      )}
    </div>
  );
};

export default VotingCampaignDetail;
