/* Classes Hero */
import { useClasses } from "@/store/tanstackStore/queries/site";

/**
 * The three levels, novice to expert. Each is a link to its part of the
 * curriculum below; hover and keyboard focus light it the same way (ring,
 * zoom, number and title warm to brand). A line joins the steps on wider
 * screens.
 */
const ClassesHero = () => {
  const { data: classesData } = useClasses();
  if (!classesData) return null;
  return (
    <div className="shell relative flex flex-col overflow-hidden page-top section-b">
      {/* ─── Background Glow ─── */}
      <div className="absolute top-1/4 right-1/4 w-[300px] h-[300px] bg-brand/10 rounded-full blur-[100px] pointer-events-none" aria-hidden="true"></div>

      {/* ─── Header Text ─── */}
      <div className="flex flex-col mb-12 md:mb-16 relative z-10 w-full">
        <p className="text-brand text-xs font-bold tracking-widest uppercase mb-3">Unlocking Potential</p>
        <h1 className="text-title text-text-primary">
          Progressing from{" "}
          <span className="text-transparent bg-clip-text bg-linear-to-r from-brand to-brand-light">Novice to Expert</span>
        </h1>
      </div>

      {/* ─── Levels ─── */}
      <ol className="relative z-10 grid w-full grid-cols-1 gap-12 md:grid-cols-3 md:gap-6">
        {/* The path from one level to the next, through the circles' centres */}
        <span className="pointer-events-none absolute left-[16.67%] right-[16.67%] top-18 hidden h-px bg-linear-to-r from-border-default via-brand/40 to-border-default md:block" aria-hidden="true" />
        {classesData.tiers.map((tier) => (
          <li key={tier.id} className="relative flex justify-center">
            <a href={`#${tier.anchor}`} className="group relative flex flex-col items-center text-center outline-none">
              {/* Step number, behind the circle */}
              <span
                className="pointer-events-none absolute -top-14 left-1/2 -translate-x-[95%] select-none font-black leading-none tracking-tighter text-[150px] text-white/[0.09] transition-[color,text-shadow] duration-500 group-hover:text-brand/35 group-hover:[text-shadow:0_0_40px_color-mix(in_oklab,var(--color-brand)_45%,transparent)] group-focus-visible:text-brand/35 group-focus-visible:[text-shadow:0_0_40px_color-mix(in_oklab,var(--color-brand)_45%,transparent)]"
                aria-hidden="true"
              >
                {tier.id}
              </span>

              <span className="relative z-10 mb-5 block h-36 w-36 overflow-hidden rounded-full border-4 border-surface-card shadow-[0_0_30px_rgba(0,0,0,0.5)] ring-2 ring-transparent transition-all duration-500 group-hover:border-brand group-hover:shadow-[0_0_30px_color-mix(in_oklab,var(--color-brand)_30%,transparent)] group-focus-visible:border-brand group-focus-visible:ring-brand/40">
                <img src={tier.image} alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110 group-focus-visible:scale-110" />
              </span>

              <span className="relative z-10 text-subheading text-base uppercase tracking-[0.15em] text-text-primary transition-colors duration-300 group-hover:text-brand group-focus-visible:text-brand md:text-lg">
                {tier.title}
              </span>
              <span className="relative z-10 mt-2 text-sm text-text-muted">{tier.tagline}</span>
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
};

export default ClassesHero;
