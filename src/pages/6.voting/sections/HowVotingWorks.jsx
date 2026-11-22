/* How Voting Works */
import { Link } from "react-router-dom";
import { Gift, LogIn, Zap } from "lucide-react";

import Icon from "@/components/ui/Icon";

const STEPS = [
  { icon: LogIn, title: "Sign in with Google", text: "One account per person keeps every count fair." },
  { icon: Gift, title: "One free vote a day", text: "In every campaign, every day from midnight (Uganda time)." },
  { icon: Zap, title: "Boost Now", text: "Add votes with MTN MoMo, Airtel Money or a card." },
];

/** The rules in three short steps, with the full page one tap away. */
export default function HowVotingWorks() {
  return (
    <section id="how-voting-works" aria-labelledby="how-title" className="scroll-mt-28">
      <div className="mb-8 flex items-end justify-between gap-4">
        <h2 id="how-title" className="text-heading">How voting works</h2>
        <Link to="/voting/how-to-vote" className="text-small font-semibold text-brand hover:underline">Full rules</Link>
      </div>
      <ol className="grid gap-4 sm:grid-cols-3">
        {STEPS.map((s, i) => (
          <li key={s.title} className="rounded-2xl bg-surface-card/60 p-6 ring-1 ring-white/8">
            <div className="mb-5 flex items-center justify-between">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand/12 text-brand">
                <Icon icon={s.icon} className="h-5 w-5" />
              </span>
              {/* Step number, zero-padded: 01, 02, 03. */}
              <span className="text-caption font-bold text-text-muted">0{i + 1}</span>
            </div>
            <h3 className="text-subheading font-bold">{s.title}</h3>
            <p className="mt-1 text-small text-text-secondary">{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
