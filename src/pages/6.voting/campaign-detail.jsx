/* Campaign Detail */
import { useState, useEffect, useRef } from "react";
import { useParams, NavLink, Navigate, useSearchParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Crown, Lock, Trophy, Users } from "lucide-react";

import { trustsPaymentReturnParams, useCampaign, useMyVote, usePaymentReturn } from "@/store/tanstackStore/queries/site";
import { useAuth } from "@/store/context/AuthContext";
import { campaignSeo } from "@/seo/seo";
import { useSeo } from "@/seo/useSeo";
import PageLoader from "@/components/ui/PageLoader";
import Icon from "@/components/ui/Icon";
import VotingCountdown from "@/pages/6.voting/sections/campaignDetail/VotingCountdown";
import VotingInfoBanner from "@/pages/6.voting/sections/campaignDetail/VotingInfoBanner";
import ParticipantCard from "@/pages/6.voting/sections/campaignDetail/ParticipantCard";
import VoteWindow from "@/pages/6.voting/sections/campaignDetail/VoteWindow";
import ShareSection from "@/pages/6.voting/sections/campaignDetail/ShareSection";
import VipStatusCard from "@/pages/6.voting/sections/campaignDetail/VipStatusCard";
import { CONTESTANT_PARAM } from "@/pages/6.voting/sections/campaignDetail/shareLinks";
import { failureHint } from "@/utils/paymentFailure";
import { campaignEndsAt } from "@/utils/voting";

// Always Kampala time: the campaign closes at the same moment for everyone.
const formatEndDate = (date, time) =>
  campaignEndsAt(date, time).toLocaleString("en-GB", {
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
  useSeo(campaign && campaignSeo(campaign));
  // A signed-in VIP voter sees their pass here, in place of the VIP button.
  const { member } = useAuth();
  const { vipStatus } = useMyVote(member?.id, campaignId);
  // What signing in from this page is for: "status" is "Already a VIP voter? Sign in".
  const [signInFor, setSignInFor] = useState("vote");

  // The contestant whose vote window is open, kept as an id so the window
  // shows the fresh count after a vote refreshes the leaderboard.
  // A contestant's own link (?contestant=…) opens with their vote window up.
  const [linkedId] = useState(() => searchParams.get(CONTESTANT_PARAM));
  // Demo mode only: ?payment=success&kind=bought|vip&votes=N&participant=ID&ticket=CODE opens
  // the window on its "done" step, read once from the address (then tidied away below).
  const [demoPayment] = useState(() => {
    if (!trustsPaymentReturnParams || searchParams.get("payment") !== "success" || !searchParams.get("participant")) return null;
    const votes = Number(searchParams.get("votes")) || 0;
    return {
      participantId: searchParams.get("participant"),
      done: searchParams.get("kind") === "vip" ? { kind: "vip", votes: votes || 10, ticketCode: searchParams.get("ticket") || "" } : { kind: "bought", votes },
    };
  });
  const [selectedId, setSelectedId] = useState(demoPayment?.participantId ?? linkedId);
  // Initial step/done data passed from PesaPal return URL or VIP shortcut.
  const [initialStep, setInitialStep] = useState(demoPayment ? "done" : null);
  const [initialDone, setInitialDone] = useState(demoPayment?.done ?? null);
  // Open with no contestant chosen yet (the VIP button).
  const [windowOpen, setWindowOpen] = useState(false);

  // PesaPal sends the payer back with ?OrderTrackingId=…&OrderMerchantReference=…. The
  // reference is kept here because the address is tidied at once; the votes show as added
  // only when the server (asking PesaPal) says the order completed.
  const [paymentRef] = useState(() => searchParams.get("OrderMerchantReference"));
  const payment = usePaymentReturn(paymentRef);
  const shownPayment = useRef(false);
  useEffect(() => {
    if (paymentRef && searchParams.has("OrderMerchantReference")) navigate(`/voting/${campaignId}`, { replace: true });
  }, [paymentRef, searchParams, campaignId, navigate]);
  useEffect(() => {
    const order = payment.order;
    if (!data || shownPayment.current || order?.status !== "completed" || order.campaignId !== campaignId) return;
    shownPayment.current = true;
    setSelectedId(order.participantId);
    // A registration fee opens the audition video; votes and VIP show what was added.
    const registration = order.kind === "registration";
    setInitialStep(registration ? "unlocked" : "done");
    setInitialDone(registration ? null : order.kind === "vip" ? { kind: "vip", votes: order.votes } : { kind: "bought", votes: order.votes });
  }, [payment.order, data, campaignId]);

  // Once the page knows the contestant, tidy the address back to the campaign's. Voting
  // closed: no window opens, so the page goes to their card instead.
  const linkedFound = Boolean(linkedId && data?.participants.some((p) => p.id === linkedId));
  const finished = data?.campaign.status === "finished";
  useEffect(() => {
    if (!linkedId || !data) return;
    if (searchParams.has(CONTESTANT_PARAM)) navigate(`/voting/${campaignId}`, { replace: true });
    if (linkedFound && finished) document.getElementById(`contestant-${linkedId}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [linkedId, linkedFound, finished, data, searchParams, campaignId, navigate]);

  // The demo payment was read on the first render: tidy the address.
  useEffect(() => {
    if (demoPayment && searchParams.get("payment") === "success") navigate(`/voting/${campaignId}`, { replace: true });
  }, [demoPayment, searchParams, campaignId, navigate]);

  if (isLoading) return <PageLoader />;
  if (!campaign) return <Navigate to="/voting" replace />;

  const sortedParticipants = data.participants;
  const selectedParticipant = sortedParticipants.find((p) => p.id === selectedId);
  const isClosed = campaign.status === "finished";

  // Open the window at the VIP step with nobody chosen: the voter picks who gets the instant votes.
  const openVip = () => {
    if (!sortedParticipants.length) return;
    setSelectedId(null);
    setInitialStep("vip");
    setInitialDone(null);
    setSignInFor("vote");
    setWindowOpen(true);
  };

  // A VIP voter back on a new phone or browser: sign in with the account they paid with.
  const openVipSignIn = () => {
    setSelectedId(null);
    setInitialStep("signin");
    setInitialDone(null);
    setSignInFor("status");
    setWindowOpen(true);
  };

  const closeWindow = () => {
    setSelectedId(null);
    setInitialStep(null);
    setInitialDone(null);
    setSignInFor("vote");
    setWindowOpen(false);
  };

  return (
    <div className="relative z-0 flex min-h-screen w-full flex-col overflow-hidden bg-surface-primary page-top section-b font-sans">
      {/* Ambient glow */}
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

        {/* Back from PesaPal: what the server has heard about the payment */}
        {paymentRef && payment.order?.status !== "completed" && (payment.checking || payment.gaveUp || payment.notFound || payment.order) && (
          <PaymentNotice reference={paymentRef} payment={payment} />
        )}

        {/* 1. Title first */}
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

        {/* 2. Cinematic banner image */}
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

        {/* 3. Countdown + Share */}
        {!isClosed ? (
          <div className="mb-12 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_300px]">
            {/* Countdown card */}
            <div className="relative overflow-hidden rounded-3xl border border-border-default bg-surface-card/60 p-6 backdrop-blur-xl md:p-8">
              <div className="pointer-events-none absolute inset-0 bg-linear-to-r from-brand/5 via-transparent to-transparent" />
              <div className="relative">
                <p className="mb-1 text-xs font-bold uppercase tracking-widest text-brand">Voting Countdown</p>
                <p className="mb-6 text-xs text-text-muted">
                  Voting ends {formatEndDate(campaign.endDate, campaign.endTime)}
                </p>
                <VotingCountdown endDate={campaign.endDate} endTime={campaign.endTime} />
                <p className="mt-6 text-center text-sm text-text-muted">
                  Tap a contestant's photo to vote ·{" "}
                  <span className="font-semibold text-text-secondary">one free vote per day</span>
                </p>
                {vipStatus.isVip ? (
                  <VipStatusCard vipStatus={vipStatus} />
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={openVip}
                      className="btn btn-vip mt-4 w-full"
                    >
                      <Crown className="h-4 w-4 text-amber-400" aria-hidden="true" />
                      Become a VIP Voter · UGX {(campaign.vipPriceUGX || 90000).toLocaleString()}
                    </button>
                    {!member && (
                      <p className="mt-3 text-center text-xs text-text-muted">
                        Already a VIP voter?{" "}
                        <button type="button" onClick={openVipSignIn} className="cursor-pointer font-semibold text-amber-300 underline underline-offset-2 hover:text-amber-200">
                          Sign in
                        </button>
                      </p>
                    )}
                  </>
                )}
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

        {/* Voting Info Banner */}
        {!isClosed && <VotingInfoBanner />}

        {/* 4. Leaderboard */}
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
                  <div key={p.id} id={`contestant-${p.id}`} className="w-[calc(50%-0.5rem)] scroll-mt-28 sm:w-48 lg:w-52">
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

      {/* Vote Window */}
      {(selectedParticipant || windowOpen) && !isClosed && (
        <VoteWindow
          // A new contestant (or VIP from the page) starts a fresh window.
          key={selectedParticipant?.id ?? "vip"}
          campaign={campaign}
          participants={sortedParticipants}
          participantId={selectedParticipant?.id}
          initialStep={initialStep}
          initialDone={initialDone}
          initialSignInFor={signInFor}
          onClose={closeWindow}
        />
      )}
    </div>
  );
}

/** Back from PesaPal before the order completed: still checking, not confirmed, or not found. */
function PaymentNotice({ reference, payment }) {
  const failed = payment.order && ["failed", "reversed"].includes(payment.order.status);
  const what = payment.order?.kind === "vip" ? "your VIP pass" : payment.order?.kind === "registration" ? "the registration fee" : "your votes";
  const tone = failed || payment.notFound ? "border-danger/30 bg-danger/10 text-danger" : "border-warning/30 bg-warning/10 text-warning";
  const message = payment.notFound
    ? "We couldn't find that payment. If money left your account, contact us and quote the reference below."
    : failed
      ? `${payment.order.failReason ? `PesaPal says: ${payment.order.failReason}. ` : "PesaPal didn't confirm this payment. "}${what === "your votes" ? "No votes were added" : what === "the registration fee" ? "The audition video is still locked" : "Your VIP pass isn't active"}. ${failureHint(payment.order.failReason) || "You can try again."} If money left your account, contact us and quote the reference below.`
      : payment.gaveUp
        ? `PesaPal hasn't confirmed your payment yet. ${what === "your votes" ? "Your votes" : what === "the registration fee" ? "The audition video" : "Your VIP pass"} will be ${what === "the registration fee" ? "unlocked" : "added"} as soon as it does; check back in a few minutes.`
        : "Confirming your payment with PesaPal…";
  return (
    <div role={failed || payment.notFound ? "alert" : "status"} className={`mb-8 max-w-2xl rounded-2xl border px-4 py-3 text-sm ${tone}`}>
      <p>{message}</p>
      <p className="mt-1 font-mono text-xs opacity-80">Reference {reference}</p>
    </div>
  );
}
