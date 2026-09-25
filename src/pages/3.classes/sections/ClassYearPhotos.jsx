import { useClasses } from "@/hooks/useSiteData";
import { NavLink } from "react-router-dom";

const ClassYearPhotos = () => {
  const { data: classesData } = useClasses();
  if (!classesData) return null;
  return (
    <div className="w-full py-24 bg-surface-primary flex flex-col px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* ─── Header ─── */}
      <div className="flex flex-col items-center gap-3 mb-20 text-center">
        <div className="flex items-center gap-3">
          <span className="w-8 h-px bg-brand"></span>
          <p className="text-brand text-xs font-bold tracking-widest uppercase">
            Our Legacy
          </p>
          <span className="w-8 h-px bg-brand"></span>
        </div>
        <h2 className="text-4xl lg:text-5xl text-text-primary font-extrabold tracking-tight">
          Class Year Photos
        </h2>
      </div>

      {/* ─── Year Blocks ─── */}
      <div className="flex flex-col gap-24">
        {classesData.classYears.map((yearClass, index) => {
          const isEven = index % 2 === 0;

          return (
            <div
              key={yearClass.year}
              className={`flex flex-col ${isEven ? "lg:flex-row" : "lg:flex-row-reverse"} items-center gap-8 lg:gap-12`}
            >
              {/* Image Group */}
              <div className="w-full lg:w-[60%] overflow-hidden rounded-2xl shadow-2xl relative group">
                <div className="absolute inset-0 bg-brand/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10 pointer-events-none"></div>
                <img
                  src={yearClass.image}
                  alt={`${yearClass.label} ${yearClass.year}`}
                  className="w-full h-[320px] md:h-[460px] object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>

              {/* Text Content */}
              <div
                className={`w-full lg:w-[40%] flex flex-col justify-center ${isEven ? "lg:pl-8" : "lg:pr-8"}`}
              >
                {/* Year heading */}
                <p className="text-text-secondary text-xs font-bold uppercase tracking-widest mb-3">
                  {yearClass.label}
                </p>
                <h3 className="text-text-primary text-5xl md:text-7xl font-extrabold mb-6 tracking-tighter">
                  {yearClass.year}
                </h3>

                {/* Divider */}
                <div className="w-16 h-1 bg-linear-to-r from-brand to-transparent mb-8"></div>

                {/* Info Text / Link */}
                <NavLink
                  to="/gallery"
                  className="text-text-secondary text-base hover:text-brand transition-colors duration-300 inline-flex items-center gap-3 group/link w-fit"
                >
                  <span className="font-semibold">{yearClass.subLabel}</span>
                  <div className="w-8 h-px bg-border-subtle group-hover/link:w-12 group-hover/link:bg-brand transition-all duration-300"></div>
                  <span className="group-hover/link:translate-x-2 transition-transform duration-300 text-brand font-bold text-lg">
                    →
                  </span>
                </NavLink>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ClassYearPhotos;
