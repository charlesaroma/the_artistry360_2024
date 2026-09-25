/* Organizer Application Submitted */
import { NavLink } from "react-router-dom";
import { ArrowLeft, CircleCheck } from "lucide-react";

const NEXT_STEPS = [
  "The Artistry360 team reviews your application",
  "You receive an email with the decision",
  "Sign in to your Organizer Dashboard",
  "Create your first campaign; it is approved before it goes live",
];

export default function OrganizerSubmitted({ orgName, email }) {
  return (
    <section className="relative flex min-h-dvh w-full items-center justify-center overflow-hidden bg-surface-primary px-4 pb-24 pt-28 text-text-primary">
      <div className="pointer-events-none absolute left-1/2 top-1/3 -z-10 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-brand/8 blur-[120px]" />
      <div className="flex w-full max-w-md flex-col items-center gap-6 text-center">
        <div className="grid h-20 w-20 place-items-center rounded-2xl border border-success/30 bg-success/15">
          <CircleCheck className="h-10 w-10 text-success" aria-hidden="true" />
        </div>
        <div>
          <h1 className="mb-2 text-2xl font-extrabold">Application received</h1>
          <p className="mx-auto max-w-sm text-sm leading-relaxed text-text-secondary">
            Thank you, <span className="font-bold text-brand">{orgName}</span>. Your Campaign Organizer application is waiting for review.
            We will reply to <span className="text-brand">{email}</span> within 24–48 hours.
          </p>
        </div>
        <ol className="w-full space-y-3 rounded-2xl border border-border-default bg-surface-card/60 p-5 text-left">
          <li className="text-[11px] font-bold uppercase tracking-widest text-text-muted">What happens next</li>
          {NEXT_STEPS.map((text, i) => (
            <li key={text} className="flex items-start gap-3">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-brand/30 bg-brand/15 text-[10px] font-bold text-brand">{i + 1}</span>
              <span className="text-sm text-text-secondary">{text}</span>
            </li>
          ))}
        </ol>
        <NavLink to="/voting" className="btn btn-ghost rounded-full">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to Campaigns
        </NavLink>
      </div>
    </section>
  );
}
