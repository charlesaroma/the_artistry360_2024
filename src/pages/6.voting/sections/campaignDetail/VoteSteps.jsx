/* Vote Window Steps */
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, CircleCheck, Clock, Crown, LoaderCircle, Repeat, ShieldCheck, Ticket, Zap } from "lucide-react";
import { NavLink } from "react-router-dom";

import { Apple } from "@/components/ui/BrandIcons";
import Google from "@/components/ui/GoogleLogo";
import AuditionVideo from "./AuditionVideo";
import ShareSection from "./ShareSection";
import { contestantLink } from "./shareLinks";
import { formatVotes } from "@/utils/voting";

const nextVoteLabel = (date) =>
  date.toLocaleString("en-GB", { weekday: "short", hour: "2-digit", minute: "2-digit" });
// "18:20": the time of day a VIP pass's daily votes arrive.
const timeOfDay = (date) => date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
const DAY = 24 * 60 * 60 * 1000;

/**
 * A VIP voter's pass: who their automatic daily votes go to, how far
 * they've got, when the next arrive, and a switch to the contestant this
 * window is for.
 */
function VipPassPanel({ participant, vipStatus, dailyVotes, switching, onSwitch }) {
  const pass = vipStatus.pass;
  const next = pass?.nextCreditAt ? new Date(pass.nextCreditAt) : null;
  const elsewhere = pass?.running && pass.contestantId !== participant.id;
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-xs text-amber-200">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 font-bold text-amber-300">
          <Crown className="h-4 w-4 text-amber-400" aria-hidden="true" /> VIP voter · {dailyVotes} votes a day, automatically
        </span>
        {vipStatus.ticketCode && (
          <span className="shrink-0 rounded-full bg-amber-400/20 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-200">
            Ticket: {vipStatus.ticketCode}
          </span>
        )}
      </div>
      {pass && (
        <p className="leading-relaxed text-text-secondary">
          {pass.running ? (
            <>
              {pass.contestantName ? (
                <>
                  {dailyVotes} votes go to <strong className="text-text-primary">{pass.contestantName}</strong> every day.
                </>
              ) : (
                "Choose who gets your daily votes."
              )}{" "}
              Day {pass.day} · {formatVotes(pass.votesGiven)} votes so far{next && ` · next ${nextVoteLabel(next)}`}
            </>
          ) : (
            <>
              Voting has closed: your daily votes are done. Day {pass.day} · {formatVotes(pass.votesGiven)} votes given
              {pass.contestantName && <> to <strong className="text-text-primary">{pass.contestantName}</strong></>}.
            </>
          )}
        </p>
      )}
      {elsewhere && (
        <button
          type="button"
          onClick={onSwitch}
          disabled={switching}
          className="flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-amber-400/40 px-3 text-xs font-bold text-amber-200 transition-colors hover:bg-amber-400/15 disabled:cursor-wait disabled:opacity-60"
        >
          {switching ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Repeat className="h-4 w-4" aria-hidden="true" />}
          Send my daily votes to {participant.fullName}
        </button>
      )}
      <p className="text-text-muted">Nothing to press: your votes are given for you, in place of the daily free vote.</p>
    </div>
  );
}

/* Photo */
// The whole portrait, never cropped: the sharp photo sits centred over a
// blurred copy of itself, so any shape of photo fills the header cleanly.
export function PhotoHeader({ participant }) {
  return (
    <div className="relative h-72 shrink-0 overflow-hidden bg-black sm:h-80">
      <img src={participant.photo} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-125 object-cover opacity-50 blur-2xl" />
      <div className="absolute inset-0 bg-linear-to-t from-surface-card via-transparent to-transparent" />
      <div className="relative flex h-full items-center justify-center px-6 pb-4 pt-6">
        <img src={participant.photo} alt={participant.fullName} className="max-h-full max-w-full rounded-2xl object-contain shadow-2xl ring-1 ring-white/15" />
      </div>
    </div>
  );
}

/* Small header for the inner steps */
function MiniHeader({ titleId, participant, title, onBack }) {
  return (
    <div className="flex items-center gap-3 border-b border-white/5 p-5 pr-16">
      {onBack && (
        <button type="button" onClick={onBack} aria-label="Back" className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full text-text-muted transition-colors hover:bg-white/5 hover:text-text-primary">
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
      )}
      {participant ? (
        <img src={participant.photo} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover object-[center_25%]" />
      ) : (
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-amber-400/15 text-amber-300">
          <Crown className="h-6 w-6" aria-hidden="true" />
        </span>
      )}
      <div className="min-w-0">
        <h2 id={titleId} className="truncate text-base font-bold text-text-primary">{title}</h2>
        {participant && <p className="truncate text-xs text-text-muted">for {participant.fullName}</p>}
      </div>
    </div>
  );
}

function ErrorLine({ error }) {
  if (!error) return null;
  return <p role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>;
}

/* 1. Choose */
export function ChooseStep({ titleId, campaign, participant, member, vipStatus, freeVoteOpensAt, voting, switchingVip, error, onFreeVote, onBuy, onVip, onSwitchVip, onSignOut, onRegister }) {
  const ProviderLogo = member?.provider === "apple" ? Apple : Google;
  const isVip = Boolean(vipStatus?.isVip);
  const dailyVotes = vipStatus?.dailyVotes || campaign.vipDailyVotes || 10;
  const vipPrice = campaign.vipPriceUGX || 90000;

  return (
    <>
      <PhotoHeader participant={participant} />
      <div className="flex flex-col gap-5 p-6 pt-2">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-brand">{campaign.title}</p>
          <h2 id={titleId} className="text-heading mt-1 text-text-primary">{participant.fullName}</h2>
          <p className="mt-1 text-sm text-text-secondary">
            <span className="font-mono font-bold text-text-primary">{formatVotes(participant.votes)}</span> votes so far
          </p>
        </div>

        {/* Audition video: locked until the registration fee is paid (docs/21); nothing when there's none. */}
        <AuditionVideo participant={participant} feeUGX={campaign.registrationFeeUGX} onUnlock={onRegister} />

        <ErrorLine error={error} />

        {/* Action Options */}
        <div className="flex flex-col gap-3">
          {/* 1. Vote: a VIP voter has no free vote, their daily votes are automatic */}
          {isVip ? (
            <VipPassPanel participant={participant} vipStatus={vipStatus} dailyVotes={dailyVotes} switching={switchingVip} onSwitch={onSwitchVip} />
          ) : freeVoteOpensAt ? (
            <p className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 text-sm text-text-secondary">
              <Clock className="h-4 w-4 text-brand" aria-hidden="true" />
              Vote used today. Next vote {nextVoteLabel(freeVoteOpensAt)}
            </p>
          ) : (
            <button
              type="button"
              onClick={onFreeVote}
              disabled={voting}
              className="btn btn-lg btn-soft disabled:cursor-wait"
            >
              {voting ? <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" /> : <CircleCheck className="h-5 w-5" aria-hidden="true" />}
              {voting ? "Counting your vote…" : "Vote"}
            </button>
          )}

          {/* 2. Buy Votes / Boost */}
          <button
            type="button"
            onClick={onBuy}
            className="btn btn-primary btn-lg"
          >
            <Zap className="h-5 w-5 fill-current" aria-hidden="true" /> Boost / Buy votes
          </button>

          {/* 3. Become a VIP Voter */}
          {!isVip && (
            <button
              type="button"
              onClick={onVip}
              className="btn btn-vip btn-lg"
            >
              <Crown className="h-5 w-5 text-amber-400" aria-hidden="true" />
              <span>Become a VIP Voter · UGX {vipPrice.toLocaleString()}</span>
            </button>
          )}

          <p className="text-center text-xs text-text-muted">
            VIP voters get {campaign.vipDailyVotes || 10} votes a day, given automatically{campaign.vipTicketPerk ? `, and a ${campaign.vipTicketPerk}` : ""}.
          </p>
        </div>

        {member && (
          <p className="flex items-center justify-center gap-2 text-xs text-text-muted">
            <ProviderLogo className="h-3.5 w-3.5" />
            Voting as {member.email}
            <button type="button" onClick={onSignOut} className="cursor-pointer font-semibold text-text-secondary underline underline-offset-2 hover:text-brand">
              Not you?
            </button>
          </p>
        )}

        <hr className="border-white/5" />
        <ShareSection url={contestantLink(campaign.id, participant.id)} name={participant.fullName} />
      </div>
    </>
  );
}

/* 2. Sign in (free vote only) */
const PROVIDERS = [
  { id: "google", label: "Continue with Google", Logo: Google, className: "bg-white text-neutral-900 hover:bg-neutral-200" },
  { id: "apple", label: "Continue with Apple", Logo: Apple, className: "border border-white/20 bg-black text-white hover:bg-neutral-900 hover:border-white/40" },
];

/**
 * Live, the press has to land on Google's own button (drawn by its script),
 * which hands over the ID token. It sits invisibly over ours, so the window
 * keeps its own "Continue with Google" look while Google takes the press.
 */
function GoogleButton({ render, onCredential, busy, disabled, voting }) {
  const ref = useRef(null);
  const [failed, setFailed] = useState("");
  // The latest handler, without redrawing Google's button each render.
  const handler = useRef(onCredential);
  useEffect(() => {
    handler.current = onCredential;
  });

  useEffect(() => {
    let cleanup;
    let alive = true;
    render(ref.current, (idToken) => handler.current(idToken))
      .then((off) => (alive ? (cleanup = off) : off()))
      .catch((err) => alive && setFailed(err.message));
    return () => {
      alive = false;
      cleanup?.();
    };
  }, [render]);

  if (failed) return <ErrorLine error={failed} />;
  const { label, className } = PROVIDERS[0];
  return (
    // Google's button takes focus; the ring shows on ours.
    <div className="group relative rounded-full focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand">
      <span aria-hidden="true" className={`btn btn-lg w-full gap-3 normal-case tracking-normal ${className} group-hover:bg-neutral-200 ${disabled ? "cursor-wait opacity-60" : ""}`}>
        {busy ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <Google className="h-5 w-5" />}
        {busy ? (voting ? "Counting your vote…" : "Signing in…") : label}
      </span>
      {busy && <span role="status" className="sr-only">{voting ? "Counting your vote…" : "Signing in…"}</span>}
      {/* Google's real button, stretched over ours and all but invisible. Kept while busy (just not pressable), so it doesn't redraw. */}
      <div
        ref={ref}
        className={`absolute inset-0 flex items-center justify-center overflow-hidden rounded-full opacity-[0.01] [&>div]:scale-y-125 ${disabled ? "pointer-events-none" : ""}`}
      />
    </div>
  );
}

const SIGN_IN_TITLE = { vote: "Sign in to vote free", vip: "Sign in to become a VIP voter", status: "Sign in to see your VIP pass" };

export function SignInStep({ titleId, participant, purpose = "vote", voterSignIn, signingIn, voting, error, onSignIn, onBack }) {
  const busy = Boolean(signingIn) || voting;
  const { live, providers } = voterSignIn;
  const preloadApple = voterSignIn.preloadApple;
  const shown = PROVIDERS.filter((p) => providers[p.id]);

  // Apple's popup must open straight from the tap, so its script loads as the step opens.
  useEffect(() => {
    if (live && providers.apple) preloadApple?.().catch(() => {});
  }, [live, providers.apple, preloadApple]);

  return (
    <>
      <MiniHeader titleId={titleId} participant={participant} title={SIGN_IN_TITLE[purpose] ?? SIGN_IN_TITLE.vote} onBack={busy ? undefined : onBack} />
      <div className="flex flex-col gap-5 p-6">
        <p className="text-sm leading-relaxed text-text-secondary">
          {purpose === "status"
            ? "Sign in with the same Google or Apple account you paid with, and your VIP pass, daily votes and ticket code show here."
            : purpose === "vip"
              ? "Your VIP pass and event ticket are kept with your account, and your daily votes are given automatically every day of the campaign. Then it's on to PesaPal to pay."
              : "Signing in makes sure everyone gets one free vote a day."}{" "}
          We only see your name and email, never your password.
        </p>

        <ErrorLine error={error} />

        {!shown.length && <ErrorLine error="Signing in to vote isn't available yet. You can still boost with paid votes." />}

        <div className="flex flex-col gap-3">
          {live && providers.google && (
            <>
              <GoogleButton render={voterSignIn.renderGoogleButton} onCredential={(idToken) => onSignIn("google", idToken)} busy={busy && signingIn === "google"} disabled={busy} voting={voting} />
            </>
          )}
          {shown.filter(({ id }) => !live || id !== "google").map(({ id, label, Logo, className }) => (
            <button
              key={id}
              type="button"
              onClick={() => onSignIn(id)}
              disabled={busy}
              className={`btn btn-lg gap-3 normal-case tracking-normal disabled:cursor-wait ${className}`}
            >
              {signingIn === id ? <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Logo className="h-5 w-5" />}
              {signingIn === id ? (voting ? "Counting your vote…" : "Signing in…") : label}
            </button>
          ))}
        </div>

        <p className="flex items-start gap-2 text-xs leading-relaxed text-text-muted">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
          <span>
            By continuing you agree to the{" "}
            <NavLink to="/voting-terms" target="_blank" className="text-text-secondary underline underline-offset-2 hover:text-brand">Voting Terms</NavLink> and{" "}
            <NavLink to="/privacy" target="_blank" className="text-text-secondary underline underline-offset-2 hover:text-brand">Privacy Policy</NavLink>.
          </span>
        </p>
      </div>
    </>
  );
}

/* 3. Done */
export function DoneStep({ titleId, campaign, participant, done, freeVoteOpensAt, vipNextAt, onBuyMore, onClose }) {
  const isVip = done?.kind === "vip";
  const isFree = done?.kind === "free";
  // Until the pass loads, the daily votes arrive 24 hours from now (about when it was paid).
  const [aDayOn] = useState(() => new Date(Date.now() + DAY));

  return (
    <div className="flex flex-col items-center gap-5 p-6 pt-10 text-center">
      <div className="relative">
        <img
          src={participant.photo}
          alt=""
          className={`h-24 w-24 rounded-full object-cover object-[center_25%] ring-4 ${
            isVip ? "ring-amber-400/50" : "ring-success/30"
          }`}
        />
        <span
          className={`absolute -bottom-1 -right-1 grid h-9 w-9 place-items-center rounded-full text-surface-primary ring-4 ring-surface-card ${
            isVip ? "bg-amber-400 text-black" : "bg-success"
          }`}
        >
          {isVip ? <Crown className="h-5 w-5" /> : <CircleCheck className="h-5 w-5" />}
        </span>
      </div>

      <div>
        <h2 id={titleId} className="text-heading text-text-primary">
          {isVip
            ? "VIP Package Activated!"
            : isFree
              ? "Vote counted"
              : `${formatVotes(done?.votes)} votes added`}
        </h2>
        <p className="mt-1 text-sm text-text-secondary">
          {participant.fullName} now has{" "}
          <span className="font-mono font-bold text-text-primary">
            {formatVotes(participant.votes)}
          </span>{" "}
          votes.
        </p>
        {isFree && freeVoteOpensAt && (
          <p className="mt-2 text-xs text-text-muted">
            Your next vote opens {nextVoteLabel(freeVoteOpensAt)}.
          </p>
        )}
        {isVip && done?.votes > 0 && (
          <p className="mt-3 rounded-2xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm leading-relaxed text-amber-100">
            You're a VIP voter. {done.votes} votes went to {participant.fullName} today, and {done.votes} more will go to {participant.fullName}{" "}
            <strong className="text-amber-300">automatically every day at about {timeOfDay(vipNextAt ?? aDayOn)}</strong> until voting closes. You don't need to come back to vote.
          </p>
        )}
      </div>

      {/* Free Event Ticket Box for VIP buyers */}
      {isVip && (
        <div className="w-full rounded-2xl border border-amber-400/30 bg-amber-400/10 p-4 text-left">
          <div className="flex items-center gap-2 text-amber-300 font-bold text-sm mb-1.5">
            <Ticket className="h-4 w-4" />
            <span>Your Free Event Ticket Pass</span>
          </div>
          <p className="text-xs text-text-secondary leading-relaxed">
            Show this verification pass for complimentary VIP admission when attending the movie premiere or showcase event:
          </p>
          <div className="mt-3 flex items-center justify-between rounded-xl bg-black/60 px-3.5 py-2.5 border border-white/10 font-mono">
            <span className="text-xs font-bold text-amber-300">{done.ticketCode || "Loading…"}</span>
            <span className="text-[10px] uppercase font-bold text-text-muted">VIP Pass</span>
          </div>
        </div>
      )}

      <div className="w-full rounded-2xl border border-white/5 bg-white/[0.03] p-4 text-left">
        <ShareSection url={contestantLink(campaign.id, participant.id)} name={participant.fullName} title="Ask friends to vote too" />
      </div>

      <div className="flex w-full flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onBuyMore}
          className="btn btn-soft flex-1"
        >
          <Zap className="h-4 w-4" aria-hidden="true" /> Boost / Buy more
        </button>
        <button
          type="button"
          onClick={onClose}
          className="btn btn-primary flex-1"
        >
          Done
        </button>
      </div>
    </div>
  );
}

/* Registration paid */
// The fee is in: the audition video, now open to everyone. Live, it opens once the server has PesaPal's word;
// until the campaign refreshes it says so rather than showing the lock again.
export function UnlockedStep({ titleId, campaign, participant, onBack, onClose }) {
  const open = participant.audition && !participant.audition.locked;
  return (
    <div className="flex flex-col gap-5 p-6 pt-10">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-success text-surface-primary">
          <CircleCheck className="h-7 w-7" aria-hidden="true" />
        </span>
        <h2 id={titleId} className="text-heading text-text-primary">Registration fee paid</h2>
        <p className="text-sm text-text-secondary">
          Thank you. {participant.fullName}'s audition video is now open to everyone who visits this page: share it with family and friends.
        </p>
      </div>
      {open ? (
        <AuditionVideo participant={participant} feeUGX={campaign.registrationFeeUGX} />
      ) : (
        <p role="status" className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-text-secondary">
          <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> Opening the video…
        </p>
      )}
      <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-4 text-left">
        <ShareSection url={contestantLink(campaign.id, participant.id)} name={participant.fullName} title="Share their page" />
      </div>
      <div className="flex w-full flex-col gap-3 sm:flex-row">
        <button type="button" onClick={onBack} className="btn btn-soft flex-1">Vote for {participant.fullName.split(" ")[0]}</button>
        <button type="button" onClick={onClose} className="btn btn-primary flex-1">Done</button>
      </div>
    </div>
  );
}
