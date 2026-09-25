import { useClasses } from "@/hooks/useSiteData";

const ClassesHero = () => {
  const { data: classesData } = useClasses();
  if (!classesData) return null;
  return (
    <div className="w-full h-screen px-4 sm:px-6 lg:px-8 bg-surface-primary flex flex-col justify-center pt-24 relative overflow-hidden">
      {/* ─── Background Glows ─── */}
      <div className="absolute top-1/4 right-1/4 w-[300px] h-[300px] bg-brand/10 rounded-full blur-[100px] pointer-events-none"></div>

      {/* ─── Header Text ─── */}
      <div className="flex flex-col mb-10 md:mb-14 relative z-10 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-3 mb-3">
          <span className="w-8 h-px bg-brand"></span>
          <p className="text-brand text-xs font-bold tracking-widest uppercase">
            Unlocking Potential
          </p>
        </div>
        <h1 className="text-text-primary text-3xl md:text-5xl lg:text-6xl font-extrabold tracking-tight">
          Progressing from{" "}
          <span className="text-transparent bg-clip-text bg-linear-to-r from-brand to-brand-light">
            Novice to Expert
          </span>
        </h1>
      </div>

      {/* ─── Tiers Grid ─── */}
      <div className="w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-6 relative z-10">
        {classesData.tiers.map((tier) => (
          <div
            key={tier.id}
            className="relative flex flex-col items-center justify-center text-center group"
          >
            {/* Massive Background Number */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-[150px] md:text-[190px] lg:text-[230px] font-black tracking-[0.2em] text-surface-card pointer-events-none select-none z-0 transition-all duration-700 group-hover:text-surface-elevated">
              {tier.id}
            </div>

            {/* Circular Image Container */}
            <div className="relative z-10 w-32 h-32 md:w-32 md:h-32 lg:w-36 lg:h-36 rounded-full overflow-hidden border-4 border-transparent group-hover:border-brand transition-all duration-500 mb-4 shadow-[0_0_30px_rgba(0,0,0,0.5)] group-hover:shadow-[0_0_30px_color-mix(in_oklab,var(--color-brand)_30%,transparent)]">
              <img
                src={tier.image}
                alt={tier.title}
                className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
              />
            </div>

            {/* Tier Title */}
            <h3 className="relative z-10 text-text-primary font-bold text-base md:text-lg lg:text-xl tracking-[0.15em] uppercase drop-shadow-lg group-hover:text-brand transition-colors duration-300">
              {tier.title}
            </h3>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ClassesHero;
