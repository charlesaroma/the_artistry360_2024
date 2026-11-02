/* Vote Window */
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

import { useAuth } from "@/store/context/AuthContext";
import { useMyVote, useVoting } from "@/store/tanstackStore/queries/site";
import BuyVotesStep from "./BuyVotesStep";
import VipPackageStep from "./VipPackageStep";
import { ChooseStep, DoneStep, SignInStep } from "./VoteSteps";

/**
 * One window for the whole vote, in steps:
 *   choose → (sign in) → voted      daily standard / VIP vote
 *   choose → buy → bought           votes bought through PesaPal
 *   choose → vip → done             VIP upgrade (multi-votes + free event ticket)
 */
export default function VoteWindow({ campaign, participant, onClose, initialStep, initialDone = null }) {
  const { member, signInVoter, voterSignIn, signOut } = useAuth();
  const { castFreeVote, buyVotes, becomeVipVoter, voting, buying, upgradingVip } = useVoting();
  const [step, setStep] = useState(initialStep ?? "choose");
  const [done, setDone] = useState(initialDone); // { kind: "free" | "bought" | "vip", votes, ticketCode, isVip }
  const [error, setError] = useState("");
  const [signingIn, setSigningIn] = useState(null); // the provider being opened
  // What signing in is for: the free vote, or paying for VIP (which is tied to the voter).
  const [signInFor, setSignInFor] = useState("vote");
  const titleId = useId();
  const panelRef = useRef(null);

  // Escape closes; the page behind stops scrolling; focus moves inside.
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    panelRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const { freeVoteOpensAt, vipStatus } = useMyVote(member?.id, campaign.id);

  const vote = async (voter) => {
    setError("");
    try {
      const res = await castFreeVote({ voterId: voter.id, campaignId: campaign.id, participantId: participant.id });
      setDone({ kind: "free", votes: res.added, isVip: res.isVip });
      setStep("done");
    } catch (err) {
      setError(err.message);
      setStep("choose");
    }
  };

  // A signed-in member votes at once; anyone else signs in first.
  const onFreeVote = () => {
    if (member) return vote(member);
    setSignInFor("vote");
    setStep("signin");
  };

  // `idToken` comes from Google's own button when live; Apple and demo mode get it themselves.
  const onSignIn = async (provider, idToken) => {
    setError("");
    setSigningIn(provider);
    try {
      // Sign in and carry on with what was pressed, so the press isn't lost.
      const voter = await signInVoter(provider, idToken);
      if (signInFor === "vip") await upgrade(voter);
      else await vote(voter);
    } catch (err) {
      setError(err.message);
    } finally {
      setSigningIn(null);
    }
  };

  const onBuy = async (votes) => {
    setError("");
    try {
      await buyVotes({ campaignId: campaign.id, participantId: participant.id, votes });
      setDone({ kind: "bought", votes });
      setStep("done");
    } catch (err) {
      setError(err.message);
    }
  };

  // Live, this leaves for PesaPal; the pass shows when the voter comes back and the server confirms it.
  const upgrade = async (voter) => {
    setError("");
    try {
      const res = await becomeVipVoter({ voterId: voter.id, campaignId: campaign.id, participantId: participant.id });
      setDone({ kind: "vip", votes: res.dailyVotes, ticketCode: res.ticketCode });
      setStep("done");
    } catch (err) {
      setError(err.message);
      setStep("vip");
    }
  };

  // VIP belongs to a voter, so anyone signed out signs in first.
  const onUpgradeVip = () => {
    if (member) return upgrade(member);
    setSignInFor("vip");
    setStep("signin");
  };

  // Back from PesaPal, the ticket code comes from the voter's pass, not the address.
  const shownDone = done?.kind === "vip" && !done.ticketCode ? { ...done, ticketCode: vipStatus.ticketCode } : done;

  // Every sub-step returns to the choice, clearing any error.
  const back = () => {
    setError("");
    setStep("choose");
  };

  return createPortal(
    <div className="fixed inset-0 z-1000 flex items-center justify-center p-4">
      {/* Backdrop: a click closes. Out of the tab order; the X below is the keyboard way out. */}
      <button type="button" aria-label="Close" tabIndex={-1} onClick={onClose} className="absolute inset-0 cursor-pointer bg-surface-primary/85 backdrop-blur-md" />

      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative flex max-h-[92dvh] w-full max-w-md flex-col overflow-y-auto rounded-3xl border border-white/10 bg-surface-card shadow-[0_24px_60px_rgba(0,0,0,0.6)] outline-none"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-20 grid h-10 w-10 cursor-pointer place-items-center rounded-full bg-black/50 text-white backdrop-blur-md transition-colors hover:bg-black/75"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* Steps: choose, then sign in, buy votes or VIP, then done. One shows at a time. */}
        {step === "choose" && (
          <ChooseStep
            titleId={titleId}
            campaign={campaign}
            participant={participant}
            member={member}
            vipStatus={vipStatus}
            freeVoteOpensAt={freeVoteOpensAt}
            voting={voting}
            error={error}
            onFreeVote={onFreeVote}
            onBuy={() => setStep("buy")}
            onVip={() => setStep("vip")}
            onSignOut={() => signOut("member")}
          />
        )}
        {step === "signin" && (
          <SignInStep titleId={titleId} participant={participant} purpose={signInFor} voterSignIn={voterSignIn} signingIn={signingIn} voting={voting} error={error} onSignIn={onSignIn} onBack={back} />
        )}
        {step === "buy" && (
          <BuyVotesStep titleId={titleId} campaign={campaign} participant={participant} buying={buying} error={error} onBuy={onBuy} onBack={back} />
        )}
        {step === "vip" && (
          <VipPackageStep
            titleId={titleId}
            campaign={campaign}
            participant={participant}
            upgradingVip={upgradingVip}
            error={error}
            onUpgrade={onUpgradeVip}
            onBack={back}
          />
        )}
        {step === "done" && (
          <DoneStep
            titleId={titleId}
            campaign={campaign}
            participant={participant}
            done={shownDone}
            freeVoteOpensAt={freeVoteOpensAt}
            onBuyMore={() => setStep("buy")}
            onClose={onClose}
          />
        )}
      </div>
    </div>,
    document.body,
  );
}
