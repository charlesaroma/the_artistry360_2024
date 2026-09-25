import { useParams, Navigate, NavLink } from "react-router-dom";
import { useProfile } from "@/hooks/useSiteData";
import PageLoader from "@/components/ui/PageLoader";
import Icon from "@/components/ui/Icon";
import { ArrowLeft, CirclePlay, Send, Sparkles } from "lucide-react";

const ProfileDetail = () => {
  const { id } = useParams();

  const { data: profile, isLoading } = useProfile(id);
  if (isLoading) return <PageLoader />;

  // If ID is invalid, fallback to the profiles list
  if (!profile) {
    return <Navigate to="/profile" replace />;
  }

  return (
    <div className="w-full min-h-screen bg-surface-primary relative flex flex-col pt-24 pb-24 z-0 overflow-hidden">
      {/* ─── Dynamic Blurred Background ─── */}
      <div className="absolute inset-0 w-full h-[800px] z-[-1] overflow-hidden pointer-events-none">
        <img
          src={profile.headerImage}
          alt="Actor Background"
          className="w-full h-full object-cover opacity-15 blur-2xl transform scale-110"
        />
        <div className="absolute inset-0 bg-linear-to-b from-surface-primary/50 via-surface-secondary/90 to-surface-primary"></div>
      </div>

      {/* ─── Top Hero Section ─── */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row gap-8 mb-24 lg:h-[600px] items-stretch z-10">
        {/* ─── Left Side: 2 stacked images ─── */}
        <div className="w-full lg:w-[25%] flex flex-row lg:flex-col gap-4">
          <div className="w-1/2 lg:w-full flex-1 overflow-hidden bg-surface-card rounded-2xl shadow-xl border border-border-default">
            <img
              src={profile.profileImg}
              alt={`Talent ${profile.talentId}`}
              className="w-full h-full object-cover opacity-90 hover:scale-105 transition-transform duration-700"
            />
          </div>
          <div className="w-1/2 lg:w-full flex-1 overflow-hidden bg-surface-card rounded-2xl shadow-xl border border-border-default">
            <img
              src={profile.profileImg}
              alt={`Talent ${profile.talentId} action`}
              className="w-full h-full object-cover opacity-70 grayscale hover:grayscale-0 hover:scale-105 transition-all duration-700"
            />
          </div>
        </div>

        {/* ─── Center: Large Profile Image ─── */}
        <div className="w-full lg:w-[45%] flex-1 relative overflow-hidden rounded-2xl shadow-2xl group border border-border-default">
          <img
            src={profile.headerImage}
            alt={`Talent ${profile.talentId}`}
            className="w-full h-full object-cover transform transition-transform duration-[2s] group-hover:scale-105"
          />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-surface-primary/80 via-surface-primary/30 to-transparent"></div>
        </div>

        {/* ─── Right Side: Info Panel (Glassmorphic) ─── */}
        <div className="w-full lg:w-[30%] flex flex-col justify-center bg-surface-card/60 backdrop-blur-xl border border-border-default rounded-2xl p-6 lg:p-8 shadow-2xl">
          {/* ─── Back Link ─── */}
          <NavLink
            to="/profile"
            className="flex items-center gap-2 text-text-muted hover:text-brand text-xs font-bold uppercase tracking-widest mb-6 transition-colors w-fit cursor-pointer"
            style={{ textDecoration: "none" }}
          >
            <Icon icon={ArrowLeft} className="w-4 h-4" />
            <span>Back to Roster</span>
          </NavLink>

          {/* ─── Talent ID — Identity Protected ─── */}
          <div className="flex flex-col gap-2 mb-6">
            <span className="text-text-muted text-[10px] font-bold uppercase tracking-widest">
              Talent Reference
            </span>
            <div className="flex items-center gap-3">
              <span className="px-4 py-2 bg-brand/15 border border-brand/40 rounded-full text-brand text-lg font-extrabold tracking-widest uppercase font-mono">
                {profile.talentId}
              </span>
            </div>
            <p className="text-text-muted text-[11px] tracking-widest uppercase">
              Identity protected · Available for booking
            </p>
          </div>

          {/* ─── Decorative Divider ─── */}
          <div className="flex gap-2 items-center mb-6">
            <div className="w-16 h-[2px] bg-linear-to-r from-brand to-brand-light"></div>
            <div className="w-3 h-3 rounded-full bg-brand/30 border border-brand"></div>
          </div>

          {/* ─── Short Bio ─── */}
          <p className="text-text-secondary text-sm leading-relaxed mb-8 font-medium">
            {profile.shortBio.substring(0, 180)}...
          </p>

          {/* ─── Expertise List ─── */}
          <div className="flex flex-col gap-3 mb-8">
            <h4 className="text-text-primary text-xs font-bold tracking-widest uppercase">
              Expertise
            </h4>
            <ul className="flex flex-col gap-2.5">
              {profile.features.map((feature, index) => (
                <li
                  key={index}
                  className="flex items-center gap-3 text-text-secondary group/feat"
                >
                  <div className="w-7 h-7 rounded-full bg-surface-primary/60 border border-border-default flex items-center justify-center group-hover/feat:bg-brand/20 group-hover/feat:border-brand/50 transition-colors">
                    <Icon
                      icon={Sparkles}
                      className="w-3.5 h-3.5 text-brand"
                    />
                  </div>
                  <span className="text-sm font-semibold tracking-wide group-hover/feat:text-text-primary transition-colors">
                    {feature}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* ─── Book This Talent CTA ─── */}
          <NavLink
            to="/contact"
            className="flex items-center justify-center gap-2 bg-brand hover:bg-brand-light text-surface-primary px-6 py-3 rounded-full font-bold text-xs tracking-widest uppercase transition-all duration-300 cursor-pointer shadow-[0_4px_20px_color-mix(in_oklab,var(--color-brand)_30%,transparent)] hover:shadow-[0_8px_30px_color-mix(in_oklab,var(--color-brand)_40%,transparent)]"
            style={{ textDecoration: "none" }}
          >
            <Icon icon={Send} className="w-4 h-4" />
            <span>Book This Talent</span>
          </NavLink>
        </div>
      </div>

      {/* ─── Featured Works Header ─── */}
      {profile.projects && profile.projects.length > 0 && (
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center text-center mb-20 z-10">
          <div className="flex items-center gap-3 mb-3">
            <span className="w-8 h-px bg-brand"></span>
            <p className="text-brand text-xs font-bold uppercase tracking-widest">
              Curated Portfolio
            </p>
            <span className="w-8 h-px bg-brand"></span>
          </div>
          <h3 className="text-text-primary text-3xl md:text-4xl font-extrabold tracking-tight">
            Featured{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-brand to-brand-light">
              Works
            </span>
          </h3>
          <div className="mt-4 w-24 h-px bg-linear-to-r from-transparent via-border-default to-transparent"></div>
        </div>
      )}

      {/* ─── Projects Timeline ─── */}
      <div className="flex flex-col gap-24 lg:gap-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 z-10">
        {profile.projects &&
          profile.projects.map((project, index) => {
            const isEven = index % 2 === 0;

            return (
              <div
                key={project.id}
                className={`flex flex-col ${isEven ? "lg:flex-row" : "lg:flex-row-reverse"} items-center relative group gap-0`}
              >
                {/* ─── Project Image Panel ─── */}
                <div className="w-full lg:w-[65%] overflow-hidden rounded-2xl shadow-2xl z-0 border border-border-default relative">
                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-[350px] md:h-[500px] object-cover group-hover:scale-105 transition-transform duration-[1.5s]"
                  />
                  <div className="absolute inset-0 bg-surface-primary/20 group-hover:bg-transparent transition-colors duration-700"></div>
                </div>

                {/* ─── Offset Text Card (Glassmorphic) ─── */}
                <div
                  className={`w-[95%] md:w-[75%] lg:w-[45%] z-10 -mt-20 lg:mt-0 ${isEven ? "lg:-ml-24" : "lg:-mr-24"}`}
                >
                  <div className="bg-surface-elevated/80 backdrop-blur-2xl border border-border-default p-8 md:p-12 rounded-2xl shadow-2xl hover:border-brand/40 hover:-translate-y-2 transition-all duration-500 relative overflow-hidden">
                    {/* ─── Glowing Accent ─── */}
                    <div
                      className={`absolute top-0 w-32 h-32 bg-brand rounded-full mix-blend-screen filter blur-[80px] opacity-10 ${isEven ? "-left-16" : "-right-16"}`}
                    ></div>

                    <div className="relative z-10">
                      <h3 className="text-text-primary text-2xl md:text-3xl font-extrabold mb-4 drop-shadow-md tracking-tight">
                        {project.title}
                      </h3>
                      <div className="w-12 h-[2px] bg-linear-to-r from-brand to-transparent mb-6"></div>

                      <p className="text-text-secondary text-sm md:text-base leading-relaxed mb-8">
                        {project.description}
                      </p>

                      <button className="flex items-center justify-center gap-3 bg-surface-card border border-border-default px-6 py-3 rounded-full text-text-primary font-bold text-xs tracking-widest uppercase hover:bg-brand hover:text-surface-primary hover:border-brand hover:shadow-[0_0_20px_color-mix(in_oklab,var(--color-brand)_40%,transparent)] transition-all duration-300 cursor-pointer">
                        <Icon
                          icon={CirclePlay}
                          className="w-5 h-5"
                        />
                        <span>Play Reel</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
};

export default ProfileDetail;
