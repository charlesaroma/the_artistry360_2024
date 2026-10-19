/* Request A Booking */
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { shortlist, useShortlist } from "@/store/context/shortlist";
import BookingForm from "./sections/BookingForm";
import BookingSent from "./sections/BookingSent";
import ShortlistChip from "./sections/ShortlistChip";

/**
 * /profile/book: the guest's shortlist and one form for all of it. No account
 * needed; the agency replies by email or phone. Talent names stay private:
 * the request carries talent IDs only.
 */
export default function BookTalentPage() {
  const ids = useShortlist();
  const [sent, setSent] = useState(null);

  // Once sent, the confirmation replaces the form.
  if (sent) return <BookingSent result={sent} />;

  return (
    <section className="shell page-top section-b">
      <Link to="/profile" className="-ml-1 mb-6 inline-flex min-h-11 items-center gap-2 px-1 text-xs font-bold uppercase tracking-widest text-text-muted hover:text-brand">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to the roster
      </Link>
      <h1 className="text-title">Request a booking</h1>
      <p className="mt-3 max-w-2xl text-text-secondary">
        Tell us about your project and how to reach you. One request covers every talent on your shortlist; our agency handles every booking.
      </p>

      {/* Empty shortlist: send them back to pick talent. */}
      {ids.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-border-default p-10 text-center">
          <p className="text-text-secondary">Your shortlist is empty. Add talents from the roster with the + button.</p>
          <Link to="/profile" className="btn btn-primary mt-5">Browse the roster</Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
          {/* Shortlist: each chip can be removed here. */}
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
            // The shortlist is spent once the request is sent.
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
