/* What We Do */
import { Clapperboard, GraduationCap, Sparkles } from "lucide-react";

const PILLARS = [
  { icon: GraduationCap, title: "Train", text: "Acting classes from beginner to advanced, built around the way real casting rooms work." },
  { icon: Sparkles, title: "Develop", text: "Profiles, showcases and campaigns that help our talent get seen by the industry." },
  { icon: Clapperboard, title: "Produce", text: "Film and stage productions that give our actors real credits and real audiences." },
];

export default function WhatWeDo() {
  return (
    <section className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 pb-24 sm:px-6 md:grid-cols-3 lg:px-8">
      {PILLARS.map(({ icon: Glyph, title, text }) => (
        <article key={title} className="rounded-3xl border border-border-default bg-surface-card/50 p-8">
          <div className="mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-brand/10">
            <Glyph className="h-7 w-7 text-brand" aria-hidden="true" />
          </div>
          <h2 className="mb-2 text-xl font-bold text-text-primary">{title}</h2>
          <p className="text-sm leading-relaxed text-text-secondary">{text}</p>
        </article>
      ))}
    </section>
  );
}
