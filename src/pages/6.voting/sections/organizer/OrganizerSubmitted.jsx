/* Campaign Request Sent */
import { NavLink } from "react-router-dom";
import { ArrowLeft, CircleCheck } from "lucide-react";

import { HOW_IT_WORKS } from "./howItWorks";

// Shown after a campaign request is sent: thanks, where we'll reply, and the steps still to come.
export default function OrganizerSubmitted({ orgName, email, phone }) {
  return (
    <section className="relative flex min-h-dvh w-full items-center justify-center overflow-hidden bg-surface-primary px-4 pb-24 pt-32 text-text-primary">
      <div className="pointer-events-none absolute left-1/2 top-1/3 -z-10 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-brand/8 blur-[120px]" />
      <div className="flex w-full max-w-md flex-col items-center gap-6 text-center">
        <div className="grid h-20 w-20 place-items-center rounded-2xl border border-success/30 bg-success/15">
          <CircleCheck className="h-10 w-10 text-success" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-heading mb-2">Request sent</h1>
          <p className="mx-auto max-w-sm text-sm leading-relaxed text-text-secondary">
            Thank you, <span className="font-bold text-text-primary">{orgName}</span>. We'll be in touch soon on{" "}
            <span className="text-text-primary">{phone}</span> or <span className="text-text-primary">{email}</span> to plan your campaign together.
          </p>
        </div>
        <ol className="w-full space-y-3 rounded-2xl border border-border-default bg-surface-card/60 p-5 text-left">
          <li className="text-xs font-bold uppercase tracking-widest text-text-muted">What happens next</li>
          {/* Skip the first step: sending the request is already done. */}
          {HOW_IT_WORKS.slice(1).map(({ title }, i) => (
            <li key={title} className="flex items-start gap-3">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-brand/30 bg-brand/15 text-xs font-bold text-brand">{i + 1}</span>
              <span className="text-sm text-text-secondary">{title}</span>
            </li>
          ))}
        </ol>
        <NavLink to="/voting" className="btn btn-ghost">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to voting
        </NavLink>
      </div>
    </section>
  );
}
