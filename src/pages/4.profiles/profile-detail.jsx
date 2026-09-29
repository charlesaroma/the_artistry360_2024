import { useParams, Navigate, NavLink, useNavigate } from "react-router-dom";
import { useProfile } from "@/store/tanstackStore/queries/site";
import PageLoader from "@/components/ui/PageLoader";
import Icon from "@/components/ui/Icon";
import { ArrowLeft, Check, CirclePlay, Plus, Send, Sparkles } from "lucide-react";
import { shortlist, useShortlist } from "@/store/context/shortlist";
import Monologues from "./sections/Monologues";
import ShortlistBar from "./sections/ShortlistBar";

const ProfileDetail = () => {
  const { id } = useParams();

  const { data: profile, isLoading } = useProfile(id);
  const picked = useShortlist().includes(profile?.talentId);
  const navigate = useNavigate();
  if (isLoading) return <PageLoader />;

  // If ID is invalid, fallback to the profiles list
  if (!profile) {
    return <Navigate to="/profile" replace />;
  }

  return (
    <div className="w-full min-h-screen bg-surface-primary relative flex flex-col page-top section-b z-0 overflow-hidden">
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
      {/* min-h, not h: the info panel grows with its content instead of spilling out */}
      <div className="shell flex flex-col lg:flex-row gap-8 mb-24 lg:min-h-[600px] items-stretch z-10">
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
        <div className="w-full lg:w-[45%] flex-1 relative min-h-[420px] overflow-hidden rounded-2xl shadow-2xl group border border-border-default">
          <img
            src={profile.headerImage}
            alt={`Talent ${profile.talentId}`}
            className="absolute inset-0 w-full h-full object-cover transform transition-transform duration-[2s] group-hover:scale-105"
          />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-surface-primary/80 via-surface-primary/30 to-transparent"></div>
        </div>

        {/* ─── Right Side: Info Panel (Glassmorphic) ─── */}
        <div className="w-full lg:w-[30%] flex flex-col justify-center gap-6 bg-surface-card/60 backdrop-blur-xl border border-border-default rounded-2xl p-6 sm:p-8 shadow-2xl">
          {/* ─── Back Link ─── */}
          <NavLink
            to="/profile"
            className="-ml-1 flex min-h-11 items-center gap-2 px-1 text-text-muted hover:text-brand text-xs font-bold uppercase tracking-widest transition-colors w-fit cursor-pointer"
            style={{ textDecoration: "none" }}
          >
            <Icon icon={ArrowLeft} className="w-4 h-4" />
            <span>Back to Roster</span>
          </NavLink>

          {/* ─── Talent ID — Identity Protected ─── */}
          <div className="flex flex-col items-start gap-3">
            <span className="text-text-muted text-xs font-bold uppercase tracking-widest">
              Talent Reference
            </span>
            <span className="px-4 py-1.5 bg-brand/15 border border-brand/40 rounded-full text-brand text-lg font-bold tracking-widest uppercase font-mono">
              {profile.talentId}
            </span>
            <p className="text-text-muted text-xs leading-relaxed tracking-widest uppercase">
              Identity protected · Available for booking
            </p>
          </div>

          {/* ─── Short Bio ─── */}
          <p className="line-clamp-4 border-t border-border-default pt-6 text-text-secondary text-sm leading-relaxed font-medium">
            {profile.shortBio}
          </p>

          {/* ─── Expertise List ─── */}
          <div className="flex flex-col gap-3">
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

          {/* ─── Book: add to the shortlist and go to the request form ─── */}
          <div className="mt-2 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => {
                shortlist.add(profile.talentId);
                navigate("/profile/book");
              }}
              className="flex min-h-12 w-full items-center justify-center gap-2 bg-brand hover:bg-brand-light text-surface-primary px-6 rounded-full font-bold text-xs tracking-widest uppercase transition-all duration-300 cursor-pointer shadow-[0_4px_20px_color-mix(in_oklab,var(--color-brand)_30%,transparent)] hover:shadow-[0_8px_30px_color-mix(in_oklab,var(--color-brand)_40%,transparent)]"
            >
              <Icon icon={Send} className="w-4 h-4" />
              <span>Book This Talent</span>
            </button>
            <button
              type="button"
              onClick={() => shortlist.toggle(profile.talentId)}
              aria-pressed={picked}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-border-default px-6 text-xs font-bold uppercase tracking-widest text-text-primary transition-colors hover:border-brand"
            >
              <Icon icon={picked ? Check : Plus} className="h-4 w-4" />
              <span>{picked ? "On your shortlist" : "Add to shortlist"}</span>
            </button>
          </div>
        </div>
      </div>

      <ShortlistBar />

      <Monologues talentId={profile.talentId} />

      {/* ─── Featured Works Header ─── */}
      {profile.projects && profile.projects.length > 0 && (
        <div className="shell flex flex-col items-center justify-center text-center mb-20 z-10">
          <div className="flex items-center gap-3 mb-3">
            <p className="text-brand text-xs font-bold uppercase tracking-widest">
              Curated Portfolio
            </p>
          </div>
          <h3 className="text-title text-text-primary">
            Featured{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-brand to-brand-light">
              Works
            </span>
          </h3>
        </div>
      )}

      {/* ─── Projects Timeline ─── */}
      <div className="flex flex-col gap-24 lg:gap-32 shell z-10">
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
                      <h3 className="text-heading text-text-primary mb-5 drop-shadow-md">
                        {project.title}
                      </h3>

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
