/* Vision & Mission */
import { Compass, Target } from "lucide-react";

const BLOCKS = [
  {
    icon: Compass,
    label: "Our vision",
    text: "To be Africa's leading catalyst for creative excellence, empowering actors and filmmakers to tell authentic stories that resonate globally.",
  },
  {
    icon: Target,
    label: "Our mission",
    text: "To discover, nurture and elevate creative talent by providing accessible, professional training, real-world industry connections and an uncompromising standard of artistic excellence.",
  },
];

export default function VisionMission() {
  return (
    <section className="shell section-b grid grid-cols-1 gap-6 md:grid-cols-2">
      {BLOCKS.map(({ icon: Glyph, label, text }) => (
        <article key={label} className="rounded-3xl border border-border-default bg-surface-card/50 p-8 md:p-10">
          <div className="mb-6 flex items-center gap-4">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-brand/10">
              <Glyph className="h-6 w-6 text-brand" aria-hidden="true" />
            </div>
            <h2 className="text-xs font-bold uppercase tracking-widest text-brand">{label}</h2>
          </div>
          <p className="text-lg leading-relaxed text-text-primary">{text}</p>
        </article>
      ))}
    </section>
  );
}
