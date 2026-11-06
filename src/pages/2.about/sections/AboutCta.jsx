/* About closing call to action */
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function AboutCta() {
  return (
    <section className="shell section-b">
      <div className="rounded-3xl border border-border-default bg-surface-card/50 px-6 py-14 text-center md:px-12">
        <h2 className="text-title mx-auto max-w-2xl text-text-primary">Ready to be seen?</h2>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-text-secondary">
          Start training with us, or talk to us about casting talent for your next production.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link to="/classes" className="btn btn-primary">
            See our classes <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link to="/contact" className="btn btn-ghost">Get in touch</Link>
        </div>
      </div>
    </section>
  );
}
