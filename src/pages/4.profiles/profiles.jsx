import Icon from "@/components/ui/Icon";
import { ArrowRight } from "lucide-react";
import { NavLink } from "react-router-dom";
import { useProfiles } from "@/store/tanstackStore/queries/site";

const Profiling = () => {
  const { data: profilesData = [] } = useProfiles();
  return (
    <div className="w-full min-h-screen bg-surface-primary relative flex flex-col page-top section-b z-0 overflow-hidden">
      {/* ─── Ambient Background ─── */}
      <div className="absolute inset-0 w-full h-full z-[-1] overflow-hidden pointer-events-none">
        <img
          src="https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&q=80&w=2000"
          alt=""
          className="w-full h-full object-cover opacity-[0.06] mix-blend-screen"
        />
        <div className="absolute inset-0 bg-linear-to-b from-surface-primary via-surface-primary/80 to-surface-secondary"></div>
      </div>

      {/* ─── Ambient Glows ─── */}
      <div className="absolute top-20 right-1/4 w-[500px] h-[500px] bg-brand/8 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-0 left-1/3 w-[400px] h-[400px] bg-brand/5 rounded-full blur-[100px] pointer-events-none"></div>

      {/* ─── Section Header ─── */}
      <div className="shell mb-16 flex flex-col items-center text-center z-10">
        <div className="flex items-center gap-3 mb-4">
          <p className="text-brand text-xs font-bold tracking-widest uppercase">
            Our Roster
          </p>
        </div>
        <h1 className="text-title text-text-primary mb-4">
          Featured{" "}
          <span className="text-transparent bg-clip-text bg-linear-to-r from-brand to-brand-light">
            Talent
          </span>
        </h1>
        <p className="text-text-secondary max-w-xl text-sm md:text-base leading-relaxed">
          Discover the faces redefining screens. All bookings go through our
          agency exclusively.
        </p>
      </div>

      {/* ─── Responsive Portrait Card Grid ─── */}
      <div className="shell z-10">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-5">
          {profilesData.map((profile) => (
            <NavLink
              key={profile.id}
              to={`/profile/${profile.id}`}
              className="group relative overflow-hidden rounded-2xl border border-border-default aspect-3/4 cursor-pointer hover:border-brand/40 transition-all duration-500 shadow-lg hover:shadow-[0_12px_40px_color-mix(in_oklab,var(--color-brand)_15%,transparent)]"
              style={{ textDecoration: "none" }}
            >
              {/* ─── Portrait Image ─── */}
              <img
                src={profile.profileImg}
                alt={`Talent ${profile.talentId}`}
                className="w-full h-full object-cover brightness-[0.7] group-hover:brightness-90 group-hover:scale-105 transition-all duration-700"
              />

              {/* ─── Details: always visible, since touch screens have no hover ─── */}
              <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-2 bg-linear-to-t from-surface-primary via-surface-primary/75 to-transparent p-3 pt-16 sm:p-4 sm:pt-20">
                {/* Talent ID only: names stay private (identity protected) */}
                <span className="w-fit rounded-full border border-brand/40 bg-brand/20 px-2.5 py-0.5 font-mono text-xs font-bold tracking-widest text-brand">
                  {profile.talentId}
                </span>
                <p className="truncate text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  {profile.features.slice(0, 2).join(" · ")}
                </p>
                <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-text-primary transition-colors group-hover:text-brand">
                  View profile
                  <Icon icon={ArrowRight} className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </div>
            </NavLink>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Profiling;
