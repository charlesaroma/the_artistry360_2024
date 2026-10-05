/* Campaign Detail */
import { useState } from "react";
import { useParams, NavLink, Navigate } from "react-router-dom";
import { ArrowLeft, Lock, Trophy, Users } from "lucide-react";

import { useCampaign } from "@/store/tanstackStore/queries/site";
import PageLoader from "@/components/ui/PageLoader";
import Icon from "@/components/ui/Icon";
import VotingCountdown from "@/pages/6.voting/sections/campaignDetail/VotingCountdown";
import VotingInfoBanner from "@/pages/6.voting/sections/campaignDetail/VotingInfoBanner";
import ParticipantCard from "@/pages/6.voting/sections/campaignDetail/ParticipantCard";
import VoteWindow from "@/pages/6.voting/sections/campaignDetail/VoteWindow";
import ShareSection from "@/pages/6.voting/sections/campaignDetail/ShareSection";

const formatEndDate = (iso) =>
  new Date(iso).toLocaleString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
  });

export default function VotingCampaignDetail() {
  const { campaignId } = useParams();
  const { data, isLoading } = useCampaign(campaignId);
  const campaign = data?.campaign;

  // The contestant whose vote window is open — kept as an id so the window
  // shows the fresh count after a vote refreshes the leaderboard.
  const [selectedId, setSelectedId] = useState(null);

  if (isLoading) return <PageLoader />;
  if (!campaign) return <Navigate to="/voting" replace />;

  const sortedParticipants = data.participants;
  const selectedParticipant = sortedParticipants.find((p) => p.id === selectedId);
  const isClosed = campaign.status === "finished";

  return (
    <div className="relative z-0 flex min-h-screen w-full flex-col overflow-hidden bg-surface-primary page-top section-b font-sans">
      {/* ─── Ambient glow ─── */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <img src={campaign.image} alt="" aria-hidden className="h-full w-full object-cover opacity-[0.04] blur-3xl scale-110" />
        <div className="absolute inset-0 bg-linear-to-b from-surface-primary via-surface-primary/96 to-surface-primary" />
        <div className="absolute right-0 top-0 h-[600px] w-[600px] rounded-full bg-brand/8 blur-[180px]" />
      </div>

      <div className="shell z-10">
        {/* Back */}
        <NavLink
          to="/voting"
          className="mb-10 inline-flex min-h-11 w-fit items-center gap-2 text-xs font-bold uppercase tracking-widest text-text-muted transition-colors hover:text-brand"
        >
          <Icon icon={ArrowLeft} className="h-4 w-4" />
          Back to Campaigns
        </NavLink>

        {/* ── 1. Title first ── */}
        <div className="mb-10 max-w-4xl">
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-brand/40 bg-brand/20 px-3 py-1 text-xs font-bold uppercase tracking-widest text-brand">
              {campaign.category}
            </span>
            <span className="flex items-center gap-1.5 rounded-full border border-white/10 bg-surface-elevated/80 px-3 py-1 text-xs font-bold uppercase tracking-widest text-text-muted">
              <Icon icon={Users} className="h-3 w-3" />
              {campaign.participants} Contestants
            </span>
            {isClosed ? (
              <span className="rounded-full border border-danger/30 bg-danger/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-danger">
                Voting Ended
              </span>
            ) : (
              <span className="flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-success">
                <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-success" />
                Live
              </span>
            )}
          </div>

          <h1 className="text-title mb-4 text-white drop-shadow-lg">{campaign.title}</h1>
          <p className="max-w-3xl text-base leading-relaxed text-text-secondary lg:text-lg">
            {campaign.description}
          </p>
        </div>

        {/* ── 2. Cinematic banner image ── */}
        <div className="relative mb-10 w-full overflow-hidden rounded-3xl border border-white/8 shadow-[0_30px_80px_rgba(0,0,0,0.55)]">
          <div className="aspect-video lg:aspect-[21/9]">
            <img src={campaign.image} alt={campaign.title} className="h-full w-full object-cover" />
          </div>
          {/* Bottom fade blends the image into the page */}
          <div className="absolute inset-0 bg-linear-to-t from-surface-primary/55 via-transparent to-transparent" />
          {isClosed && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm">
              <div className="text-center">
                <Icon icon={Lock} className="mx-auto mb-3 h-14 w-14 text-white/80" />
                <p className="text-xl font-bold uppercase tracking-widest text-white">Voting Ended</p>
              </div>
            </div>
          )}
        </div>

        {/* ── 3. Countdown + Share ── */}
        {!isClosed ? (
          <div className="mb-12 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_300px]">
            {/* Countdown card */}
            <div className="relative overflow-hidden rounded-3xl border border-border-default bg-surface-card/60 p-6 backdrop-blur-xl md:p-8">
              <div className="pointer-events-none absolute inset-0 bg-linear-to-r from-brand/5 via-transparent to-transparent" />
              <div className="relative">
                <p className="mb-1 text-xs font-bold uppercase tracking-widest text-brand">Voting Countdown</p>
                <p className="mb-6 text-xs text-text-muted">
                  Voting ends {formatEndDate(campaign.endDate)}
                </p>
                <VotingCountdown endDate={campaign.endDate} />
                <p className="mt-6 text-center text-sm text-text-muted">
                  Tap a contestant's photo to vote ·{" "}
                  <span className="font-semibold text-text-secondary">one free vote per day</span>
                </p>
              </div>
            </div>

            {/* Share card */}
            <div className="flex flex-col gap-4 rounded-3xl border border-border-default bg-surface-card/60 p-6 backdrop-blur-xl">
              <p className="text-xs font-bold uppercase tracking-widest text-brand">Share This Voting</p>
              <ShareSection name={campaign.title} />
            </div>
          </div>
        ) : (
          campaign.winner && (
            <div className="mb-12 flex items-center gap-5 rounded-3xl border border-gold/30 bg-gold/10 p-6 backdrop-blur-xl md:p-8">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gold/20">
                <Icon icon={Trophy} className="h-8 w-8 text-gold" />
              </div>
              <div>
                <span className="mb-1 block text-xs font-bold uppercase tracking-widest text-gold">Official Winner</span>
                <span className="text-3xl font-bold tracking-tight text-white">{campaign.winner}</span>
              </div>
            </div>
          )
        )}

        {/* ─── Voting Info Banner ─── */}
        {!isClosed && <VotingInfoBanner />}

        {/* ── 4. Leaderboard ── */}
        <div className="mb-10 mt-10 flex items-center justify-between border-b border-border-default pb-4">
          <h2 className="text-heading tracking-wide text-white">
            {isClosed ? "Final Standings" : "Live Leaderboard"}
          </h2>
          <span className="hidden text-xs font-bold uppercase tracking-widest text-text-muted sm:block">
            Ranked by total votes
          </span>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 md:gap-x-6 lg:grid-cols-5">
          {sortedParticipants.map((p, index) => (
            <ParticipantCard
              key={p.id}
              participant={p}
              rank={index + 1}
              disabled={isClosed}
              onClick={() => setSelectedId(p.id)}
            />
          ))}
        </div>
      </div>

      {/* ─── Vote Window ─── */}
      {selectedParticipant && !isClosed && (
        <VoteWindow
          campaign={campaign}
          participant={selectedParticipant}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  );
}
