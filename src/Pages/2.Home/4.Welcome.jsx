import { NavLink } from "react-router-dom";

const Welcome = () => {
  return (
    <div className="w-full relative bg-surface-primary py-24 overflow-hidden">
      {/* ─── Background Elements ─── */}
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-brand/5 rounded-full blur-[100px] pointer-events-none"></div>

      {/* ─── Main Content Wrapper ─── */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-start gap-12 lg:gap-24 relative z-10">
          {/* ─── Left Selection: Titles ─── */}
          <div className="w-full lg:w-1/2 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <span className="w-8 h-px bg-brand"></span>
              <span className="text-brand font-bold uppercase tracking-widest text-xs">
                About The Artistry360
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl text-text-primary font-extrabold tracking-tight leading-tight">
              Welcome to{" "}
              <span className="block mt-2 text-transparent bg-clip-text bg-linear-to-r from-text-primary to-text-muted">
                The Artistry360
              </span>
            </h1>
          </div>

          {/* ─── Right Section: Body & CTA ─── */}
          <div className="w-full lg:w-1/2 flex flex-col gap-8 justify-center mt-4 lg:mt-12">
            <p className="text-text-secondary text-base lg:text-lg leading-relaxed text-justify relative">
              <span className="absolute -top-10 -left-6 text-6xl text-surface-card font-serif opacity-50 z-[-1]">
                "
              </span>
              At The Artistry360, we believe that every individual possesses the
              potential to become a skilled and confident actor. Our mission is
              to nurture this potential, transforming aspiring talents into
              consummate professionals. With a commitment to excellence, we
              provide comprehensive training programs designed to instill
              strength, boldness, and confidence in every participant.
            </p>

            <NavLink
              to="/classes"
              className="group flex items-center gap-3 w-fit"
            >
              <span className="text-text-primary font-bold text-sm uppercase tracking-widest group-hover:text-brand transition-colors duration-300">
                Learn More
              </span>
              <div className="w-10 h-px bg-border-subtle group-hover:bg-brand group-hover:w-16 transition-all duration-300"></div>
            </NavLink>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Welcome;
