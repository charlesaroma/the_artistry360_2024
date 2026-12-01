/* Vote Window */
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

import { useAuth } from "@/store/context/AuthContext";
import { myVoteQuery, useMyVote, useVoting } from "@/store/tanstackStore/queries/site";
import BuyVotesStep from "./BuyVotesStep";
import PaymentFailedStep from "./PaymentFailedStep";
import PesapalStep from "./PesapalStep";
import RegistrationStep from "./RegistrationStep";
import VipPackageStep from "./VipPackageStep";
import { ChooseStep, DoneStep, SignInStep, UnlockedStep } from "./VoteSteps";
import { formatVotes } from "@/utils/voting";

/**
 * One window for the whole vote, in steps:
 *   choose → (sign in) → voted               the free daily vote (1, VIP or not)
 *   choose → buy → pay → bought              votes bought through PesaPal
 *   choose → vip → (sign in) → pay → done    VIP upgrade (multi-votes + free event ticket)
 *   choose → registration → pay → unlocked   the registration fee, which opens the audition video (docs/21)
 *   pay → failed → (try again) buy | vip | registration   PesaPal turned it down: why, then a new payment
 * "pay" is PesaPal's own page, inside this window. Opened from the campaign
 * page's VIP button there's no contestant yet: the VIP step asks who gets
 * the instant votes.
 */
export default function VoteWindow({ campaign, participants, participantId, onClose, initialStep, initialDone = null, initialSignInFor = "vote" }) {
  const queryClient = useQueryClient();
  const { member, signInVoter, voterSignIn, signOut } = useAuth();
  const { castFreeVote, buyVotes, becomeVipVoter, setVipContestant, payRegistration, voting, buying, upgradingVip, switchingVip, payingRegistration } = useVoting();
  const [step, setStep] = useState(initialStep ?? "choose");
  const [done, setDone] = useState(initialDone); // { kind: "free" | "bought" | "vip", votes, ticketCode, isVip }
  const [error, setError] = useState("");
  const [failure, setFailure] = useState(null); // { reference, kind, reason }: PesaPal turned the payment down
  const [signingIn, setSigningIn] = useState(null); // the provider being opened
  // What signing in is for: the free vote, paying for VIP (which is tied to the voter), or seeing a VIP pass already bought.
  const [signInFor, setSignInFor] = useState(initialSignInFor);
  // The contestant this window is for; the VIP step can choose or change it.
  const [chosenId, setChosenId] = useState(participantId ?? null);
  const participant = participants.find((p) => p.id === chosenId) ?? null;
  // A checkout open in the PesaPal step: { reference, redirectUrl, kind, amountUGX, label }.
  const [checkout, setCheckout] = useState(null);
  const titleId = useId();
  const panelRef = useRef(null);
  // One vote or payment request at a time. The buttons also disable, but only after the next render; this
  // blocks a second click in the same instant, so an order can never be sent twice.
  const busyRef = useRef(false);
  const once = (action) => async (...args) => {
    if (busyRef.current) return;
    busyRef.current = true;
    try {
      return await action(...args);
    } finally {
      busyRef.current = false;
    }
  };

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

  // The phone's Back button closes the window rather than leaving the page: the window adds a
  // history entry of its own, and Back takes it away. Closed any other way, it takes its entry back
  // off, unless the page has replaced it meanwhile (then it's left, harmlessly). The push waits a tick
  // so React's development double-mount can't leave a stray entry behind.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });
  useEffect(() => {
    const mark = `vote-window-${Math.random().toString(36).slice(2)}`;
    let pushed = false;
    let wentBack = false;
    const timer = setTimeout(() => {
      window.history.pushState({ ...window.history.state, a360Window: mark }, "");
      pushed = true;
    }, 0);
    const onPop = () => {
      if (!pushed || window.history.state?.a360Window === mark) return;
      wentBack = true;
      onCloseRef.current();
    };
    window.addEventListener("popstate", onPop);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("popstate", onPop);
      if (pushed && !wentBack && window.history.state?.a360Window === mark) window.history.back();
    };
  }, []);

  const { freeVoteOpensAt, vipStatus } = useMyVote(member?.id, campaign.id);

  const vote = once(async (voter) => {
    setError("");
    try {
      const res = await castFreeVote({ voterId: voter.id, campaignId: campaign.id, participantId: participant.id });
      setDone({ kind: "free", votes: res.added, isVip: res.isVip });
      setStep("done");
    } catch (err) {
      // A VIP voter who just signed in: no free vote to cast, so show them their pass instead.
      if (err.code === "vip_auto") await queryClient.invalidateQueries({ queryKey: ["member"] });
      else setError(err.message);
      setStep("choose");
    }
  });

  // A VIP voter's automatic daily votes go to this window's contestant from the next day on.
  const switchVip = once(async () => {
    setError("");
    try {
      await setVipContestant({ voterId: member?.id, campaignId: campaign.id, participantId: participant.id });
    } catch (err) {
      setError(err.message);
    }
  });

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
      if (signInFor === "status") await showPass(voter);
      else if (signInFor === "vip") await upgrade(voter);
      else await vote(voter);
    } catch (err) {
      setError(err.message);
    } finally {
      setSigningIn(null);
    }
  };

  // Live, a checkout comes back and PesaPal opens in this window; demo mode is done at once.
  const pay = (res, details) => {
    if (res.redirectUrl) {
      setCheckout({ reference: res.reference, redirectUrl: res.redirectUrl, ...details });
      setStep("pay");
      return true;
    }
    return false;
  };

  const onBuy = once(async (votes) => {
    setError("");
    try {
      const res = await buyVotes({ campaignId: campaign.id, participantId: participant.id, votes });
      const label = `${formatVotes(votes)} vote${votes === 1 ? "" : "s"} for ${participant.fullName}`;
      if (pay(res, { kind: "votes", amountUGX: votes * campaign.votePriceUGX, label })) return;
      setDone({ kind: "bought", votes });
      setStep("done");
    } catch (err) {
      setError(err.message);
    }
  });

  // The registration fee: anyone may pay it, signed in or not; it opens the audition video for everyone.
  const onRegister = once(async () => {
    setError("");
    try {
      const res = await payRegistration({ campaignId: campaign.id, participantId: participant.id });
      if (pay(res, { kind: "registration", amountUGX: campaign.registrationFeeUGX ?? 0, label: `Registration fee for ${participant.fullName}` })) return;
      setStep("unlocked");
    } catch (err) {
      // Someone else paid it meanwhile: the video is open, nothing to pay.
      if (err.code === "already_paid") {
        await queryClient.invalidateQueries({ queryKey: ["site"] });
        setStep("unlocked");
        return;
      }
      setError(err.message);
    }
  });

  const upgrade = once(async (voter) => {
    setError("");
    try {
      const res = await becomeVipVoter({ voterId: voter.id, campaignId: campaign.id, participantId: participant.id });
      if (pay(res, { kind: "vip", amountUGX: campaign.vipPriceUGX, label: `VIP voter pass, ${campaign.title}` })) return;
      setDone({ kind: "vip", votes: res.dailyVotes, ticketCode: res.ticketCode });
      setStep("done");
    } catch (err) {
      // Already a VIP voter (they just signed in): their pass, not an error.
      if (err.code === "already_vip") {
        await queryClient.invalidateQueries({ queryKey: ["member"] });
        if (participant) setStep("choose");
        else onClose();
        return;
      }
      setError(err.message);
      setStep("vip");
    }
  });

  // "Already a VIP voter? Sign in": their pass shows on the campaign page; another account says so here.
  const showPass = async (voter) => {
    const status = await queryClient.fetchQuery({ ...myVoteQuery(voter.id, campaign.id), staleTime: 0 });
    if (status.isVip) return onClose();
    setError("This account isn't a VIP voter in this campaign. If you paid with another Google or Apple account, sign in with that one below.");
  };

  // PesaPal settled the checkout (the server asked it).
  const onPaid = useCallback((order) => {
    setCheckout(null);
    if (order.kind === "registration") return setStep("unlocked");
    setDone(order.kind === "vip" ? { kind: "vip", votes: order.votes } : { kind: "bought", votes: order.votes });
    setStep("done");
  }, []);
  // PesaPal turned it down: say why, in this window. Try again starts a new payment.
  const onPayFailed = useCallback((failed) => {
    setCheckout(null);
    setFailure(failed);
    setStep((s) => (s === "pay" ? "failed" : s));
  }, []);
  const retry = () => {
    setStep(failure?.kind === "vip" ? "vip" : failure?.kind === "registration" ? "registration" : "buy");
    setFailure(null);
    setError("");
  };

  // VIP belongs to a voter, so anyone signed out signs in first.
  const onUpgradeVip = () => {
    if (member) return upgrade(member);
    setSignInFor("vip");
    setStep("signin");
  };

  // Back from PesaPal, the ticket code comes from the voter's pass, not the address.
  const shownDone = done?.kind === "vip" && !done.ticketCode ? { ...done, ticketCode: vipStatus.ticketCode } : done;

  // Every sub-step returns to the choice, clearing any error; with no contestant chosen yet, there's no choice to go back to.
  const back = () => {
    setError("");
    if (participant) setStep("choose");
    else onClose();
  };
  // Leaving PesaPal goes back to what was being paid for. A payment already approved still counts.
  const leavePay = () => {
    setStep(checkout?.kind === "vip" ? "vip" : checkout?.kind === "registration" ? "registration" : "buy");
    setCheckout(null);
  };
  const paying = step === "pay";
  // Choosing what to pay for takes two columns on a laptop, and scrolls inside its own header and Pay bar; the other steps stay narrow.
  const wide = step === "vip" || step === "buy" || step === "registration";
  // On a phone, signing in is a small window in the middle; done and failed rise from the bottom,
  // only as tall as they need; the rest fill the screen.
  const centred = step === "signin";
  const sheet = step === "done" || step === "failed" || step === "unlocked";

  return createPortal(
    // On a phone: full screen, a small window in the middle, or a sheet from the bottom. From 640px up, a window over the page.
    <div className={`fixed inset-0 z-1000 flex justify-center sm:items-center sm:p-4 ${sheet ? "items-end" : centred ? "items-center p-4" : "items-center"}`}>
      {/* Backdrop: a click closes. Out of the tab order; the X below is the keyboard way out. */}
      <button type="button" aria-label="Close" tabIndex={-1} onClick={onClose} className="absolute inset-0 cursor-pointer bg-surface-primary/85 backdrop-blur-md" />

      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative flex w-full flex-col border-white/10 bg-surface-card shadow-[0_24px_60px_rgba(0,0,0,0.6)] outline-none ${
          // PesaPal's form needs the room: the whole screen on a phone, a wider window otherwise.
          paying ? "h-dvh overflow-hidden sm:h-[92dvh] sm:max-w-2xl sm:rounded-3xl sm:border" : `sm:h-auto sm:max-h-[92dvh] sm:max-w-md sm:rounded-3xl sm:border ${
                centred
                  ? "max-h-[92dvh] overflow-y-auto rounded-3xl border"
                  : sheet
                    ? "max-h-[92dvh] overflow-y-auto rounded-t-3xl border-t pb-[env(safe-area-inset-bottom)]"
                    : `h-dvh ${wide ? "overflow-hidden lg:max-w-[860px]" : "overflow-y-auto"}`
              }`
        }`}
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
        {step === "choose" && participant && (
          <ChooseStep
            titleId={titleId}
            campaign={campaign}
            participant={participant}
            member={member}
            vipStatus={vipStatus}
            freeVoteOpensAt={freeVoteOpensAt}
            voting={voting}
            switchingVip={switchingVip}
            error={error}
            onFreeVote={onFreeVote}
            onBuy={() => setStep("buy")}
            onVip={() => setStep("vip")}
            onSwitchVip={switchVip}
            onSignOut={() => signOut("member")}
            onRegister={() => {
              setError("");
              setStep("registration");
            }}
          />
        )}
        {step === "registration" && participant && (
          <RegistrationStep titleId={titleId} campaign={campaign} participant={participant} paying={payingRegistration} error={error} onPay={onRegister} onBack={back} />
        )}
        {step === "unlocked" && participant && <UnlockedStep titleId={titleId} campaign={campaign} participant={participant} onBack={back} onClose={onClose} />}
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
            participants={participants}
            upgradingVip={upgradingVip}
            error={error}
            onChoose={setChosenId}
            onUpgrade={onUpgradeVip}
            onBack={back}
          />
        )}
        {paying && checkout && <PesapalStep titleId={titleId} checkout={checkout} onCompleted={onPaid} onFailed={onPayFailed} onBack={leavePay} />}
        {step === "failed" && failure && <PaymentFailedStep titleId={titleId} failure={failure} onRetry={retry} onClose={onClose} />}
        {step === "done" && participant && (
          <DoneStep
            titleId={titleId}
            campaign={campaign}
            participant={participant}
            done={shownDone}
            freeVoteOpensAt={freeVoteOpensAt}
            vipNextAt={vipStatus.pass?.nextCreditAt ? new Date(vipStatus.pass.nextCreditAt) : null}
            onBuyMore={() => setStep("buy")}
            onClose={onClose}
          />
        )}
      </div>
    </div>,
    document.body,
  );
}
