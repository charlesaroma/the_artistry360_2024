/* What We Do */
import { Clapperboard, GraduationCap, Sparkles } from "lucide-react";

const PILLARS = [
  {
    icon: GraduationCap,
    title: "Professional training & academics",
    text: "From core acting techniques and vocal control to script analysis and character development, our masterclasses and workshops are designed to stretch your limits and refine your craft. We have trained over 300 aspiring actors, turning raw potential into screen-ready professionals.",
  },
  {
    icon: Sparkles,
    title: "Elite casting & representation",
    text: "We don't just train, we connect. The Artistry360 is a trusted casting agency, linking our certified talent with directors, producers and production houses looking for the next big thing.",
  },
  {
    icon: Clapperboard,
    title: "The Highschool Film Initiative",
    text: "The future of African cinema starts early. Through outreach in secondary schools we train students in filmmaking, screenwriting and performance, ending in real local cinema premieres that celebrate their work.",
  },
];

export default function WhatWeDo() {
  return (
    <section className="shell section-b">
      <div className="mb-10 text-center">
        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-brand">What we do</p>
        <h2 className="text-title text-text-primary">Train. Connect. Produce.</h2>
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {PILLARS.map(({ icon: Glyph, title, text }) => (
          <article key={title} className="rounded-3xl border border-border-default bg-surface-card/50 p-8">
            <div className="mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-brand/10">
              <Glyph className="h-7 w-7 text-brand" aria-hidden="true" />
            </div>
            <h3 className="text-subheading mb-3 text-text-primary">{title}</h3>
            <p className="text-sm leading-relaxed text-text-secondary">{text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
