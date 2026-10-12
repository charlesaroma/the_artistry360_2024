/* Campaign Detail */
import { useState, useEffect } from "react";
import { useParams, NavLink, Navigate, useSearchParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Crown, Lock, Trophy, Users } from "lucide-react";

import { useCampaign } from "@/store/tanstackStore/queries/site";
import PageLoader from "@/components/ui/PageLoader";
import Icon from "@/components/ui/Icon";
import VotingCountdown from "@/pages/6.voting/sections/campaignDetail/VotingCountdown";
import VotingInfoBanner from "@/pages/6.voting/sections/campaignDetail/VotingInfoBanner";
import ParticipantCard from "@/pages/6.voting/sections/campaignDetail/ParticipantCard";
import VoteWindow from "@/pages/6.voting/sections/campaignDetail/VoteWindow";
import ShareSection from "@/pages/6.voting/sections/campaignDetail/ShareSection";
import { campaignEndsAt } from "@/utils/voting";

// Always Kampala time: the campaign closes at the same moment for everyone.
const formatEndDate = (date) =>
  campaignEndsAt(date).toLocaleString("en-GB", {
    timeZone: "Africa/Kampala",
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
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { data, isLoading } = useCampaign(campaignId);
  const campaign = data?.campaign;

  // The contestant whose vote window is open — kept as an id so the window
  // shows the fresh count after a vote refreshes the leaderboard.
  const [selectedId, setSelectedId] = useState(null);
  // Initial step/done data passed from PesaPal return URL or VIP shortcut.
  const [initialStep, setInitialStep] = useState(null);
  const [initialDone, setInitialDone] = useState(null);

  // Handle PesaPal redirect back: ?payment=success&kind=bought|vip&votes=N&participant=ID&ticket=CODE
  useEffect(() => {
    if (!data || searchParams.get("payment") !== "success") return;
    const kind = searchParams.get("kind");
    const participantId = searchParams.get("participant");
    const votes = Number(searchParams.get("votes")) || 0;
    const ticketCode = searchParams.get("ticket") || "";
    if (!participantId) return;
    setSelectedId(participantId);
    setInitialStep("done");
    setInitialDone(
      kind === "vip"
        ? { kind: "vip", votes: data.campaign?.vipDailyVotes || 10, ticketCode }
        : { kind: "bought", votes },
    );
    navigate(`/voting/${campaignId}`, { replace: true });
  }, [data, searchParams, campaignId, navigate]);

  if (isLoading) return <PageLoader />;
  if (!campaign) return <Navigate to="/voting" replace />;

  const sortedParticipants = data.participants;
  const selectedParticipant = sortedParticipants.find((p) => p.id === selectedId);
  const isClosed = campaign.status === "finished";

  // Open VoteWindow directly at the VIP step, pre-selecting the top-ranked contestant.
  const openVip = () => {
    const top = sortedParticipants[0];
    if (!top) return;
    setSelectedId(top.id);
    setInitialStep("vip");
    setInitialDone(null);
  };

  const closeWindow = () => {
    setSelectedId(null);
    setInitialStep(null);
    setInitialDone(null);
  };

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
                <button
                  type="button"
                  onClick={openVip}
                  className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-amber-400/35 bg-amber-400/10 px-4 py-3 text-sm font-bold text-amber-300 transition-all hover:border-amber-400/60 hover:bg-amber-400/15"
                >
                  <Crown className="h-4 w-4 text-amber-400" aria-hidden="true" />
                  Become a VIP Voter · UGX {(campaign.vipPriceUGX || 90000).toLocaleString()}
                </button>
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

        {/* 1st on its own row, 2nd and 3rd below, then everyone else. Every
            card is the same width, so the rows line up centred. */}
        <div className="flex flex-col gap-10">
          {[sortedParticipants.slice(0, 1), sortedParticipants.slice(1, 3), sortedParticipants.slice(3)]
            .filter((row) => row.length)
            .map((row, r) => (
              <div key={r} className="flex flex-wrap justify-center gap-x-4 gap-y-8 md:gap-x-6">
                {row.map((p) => (
                  <div key={p.id} className="w-[calc(50%-0.5rem)] sm:w-48 lg:w-52">
                    <ParticipantCard
                      participant={p}
                      rank={sortedParticipants.indexOf(p) + 1}
                      disabled={isClosed}
                      onClick={() => setSelectedId(p.id)}
                    />
                  </div>
                ))}
              </div>
            ))}
        </div>
      </div>

      {/* ─── Vote Window ─── */}
      {selectedParticipant && !isClosed && (
        <VoteWindow
          campaign={campaign}
          participant={selectedParticipant}
          initialStep={initialStep}
          initialDone={initialDone}
          onClose={closeWindow}
        />
      )}
    </div>
  );
}
