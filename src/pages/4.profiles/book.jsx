/* Request A Booking */
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CircleCheck } from "lucide-react";

import { shortlist, useShortlist } from "@/store/context/shortlist";
import BookingForm from "./sections/BookingForm";
import ShortlistChip from "./sections/ShortlistChip";

/**
 * /profile/book: the guest's shortlist and one form for all of it. No account
 * needed; the agency replies by email or phone. Talent names stay private:
 * the request carries talent IDs only.
 */
export default function BookTalentPage() {
  const ids = useShortlist();
  const [sent, setSent] = useState(null);

  if (sent) {
    return (
      <section className="shell page-top section-b flex min-h-[70vh] flex-col items-center justify-center gap-4 text-center">
        <CircleCheck className="h-14 w-14 text-success" aria-hidden="true" />
        <h1 className="text-title">Request received</h1>
        <p className="max-w-md text-text-secondary">
          Thank you. Our team will contact you within two working days to talk through the project and each talent's availability.
        </p>
        <Link to="/profile" className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-full border border-border-default px-5 text-sm font-semibold hover:border-brand">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to the roster
        </Link>
      </section>
    );
  }

  return (
    <section className="shell page-top section-b">
      <Link to="/profile" className="-ml-1 mb-6 inline-flex min-h-11 items-center gap-2 px-1 text-xs font-bold uppercase tracking-widest text-text-muted hover:text-brand">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to the roster
      </Link>
      <h1 className="text-title">Request a booking</h1>
      <p className="mt-3 max-w-2xl text-text-secondary">
        Tell us about your project and how to reach you. One request covers every talent on your shortlist; our agency handles every booking.
      </p>

      {ids.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-border-default p-10 text-center">
          <p className="text-text-secondary">Your shortlist is empty. Add talents from the roster with the + button.</p>
          <Link to="/profile" className="mt-5 inline-flex min-h-11 items-center rounded-full bg-brand px-5 text-sm font-bold text-black">Browse the roster</Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
          <aside aria-label="Your shortlist">
            <h2 className="mb-3 text-xs font-bold uppercase tracking-widest text-text-muted">
              Your shortlist ({ids.length})
            </h2>
            <ul className="flex flex-col gap-2">
              {ids.map((id) => <ShortlistChip key={id} talentId={id} />)}
            </ul>
            <Link to="/profile" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-brand hover:underline">+ Add more talent</Link>
          </aside>
          <BookingForm
            talentIds={ids}
            onSent={(result) => {
              shortlist.clear();
              setSent(result);
            }}
          />
        </div>
      )}
    </section>
  );
}
