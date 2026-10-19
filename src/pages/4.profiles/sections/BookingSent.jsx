/* Booking Sent */
import { Link } from "react-router-dom";
import { ArrowLeft, CircleCheck } from "lucide-react";

const STEPS = [
  "We check each talent's availability for your dates.",
  "We contact you within two working days, by the email or phone you gave.",
  "Quote your reference when you get in touch with us.",
];

/** The guest's confirmation: their reference, what they asked for, where we'll reply, and what happens next. */
export default function BookingSent({ result }) {
  // Whichever contact details they gave, joined for the second step.
  const contact = [result.email, result.phone].filter(Boolean).join(" or ");
  return (
    <section className="shell page-top section-b flex min-h-[70vh] flex-col items-center justify-center gap-4 text-center">
      <CircleCheck className="h-14 w-14 text-success" aria-hidden="true" />
      <h1 className="text-title">Request received</h1>
      {/* Reference */}
      {result.reference && (
        <p className="text-text-secondary">
          Your reference is <strong className="font-mono text-lg tracking-widest text-brand">{result.reference}</strong>
        </p>
      )}
      {result.talentIds?.length > 0 && (
        <p className="max-w-md text-sm text-text-muted">
          Talent requested: <span className="font-mono font-bold text-text-secondary">{result.talentIds.join(", ")}</span>
        </p>
      )}
      <ol className="mt-2 flex max-w-md flex-col gap-2 text-left text-sm text-text-secondary">
        {STEPS.map((s, i) => (
          <li key={s} className="flex gap-3">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand/15 text-xs font-bold text-brand">{i + 1}</span>
            {/* Step two names their own email or phone when there is one. */}
            <span>{i === 1 && contact ? `We contact you within two working days at ${contact}.` : s}</span>
          </li>
        ))}
      </ol>
      <Link to="/profile" className="btn btn-ghost mt-4">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to the roster
      </Link>
    </section>
  );
}
