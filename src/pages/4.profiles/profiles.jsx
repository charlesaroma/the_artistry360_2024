import { useSearchParams } from "react-router-dom";

import Pagination from "@/components/ui/Pagination";
import { useProfiles } from "@/store/tanstackStore/queries/site";
import ShortlistBar from "./sections/ShortlistBar";
import TalentCard from "./sections/TalentCard";

// The roster: 20 talents a page, the page in the URL (?page=2) so Back and
// shared links return to it. Shortlist talents here, then request a booking.
const Profiling = () => {
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get("page")) || 1);
  const { data, isPlaceholderData } = useProfiles(page);
  const profiles = data?.items ?? [];
  const goTo = (next) => {
    setParams(next > 1 ? { page: String(next) } : {});
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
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
          Discover the faces redefining screens. Tap + to shortlist the talents
          you want, then send one booking request; our agency handles every booking.
        </p>
      </div>

      {/* ─── Roster Grid ─── */}
      <div className="shell z-10 flex flex-col gap-10 pb-24">
        <div className={`grid grid-cols-2 gap-4 transition-opacity md:grid-cols-3 md:gap-5 lg:grid-cols-4 xl:grid-cols-5 ${isPlaceholderData ? "opacity-60" : ""}`}>
          {profiles.map((profile) => (
            <TalentCard key={profile.id} profile={profile} />
          ))}
        </div>
        {data && <Pagination page={data.page} pageCount={data.pageCount} onPage={goTo} label="Roster pages" />}
      </div>

      <ShortlistBar />
    </div>
  );
};

export default Profiling;
