/* Founder */
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import { useProfile } from "@/hooks/useSiteData";

const FOUNDER_PROFILE_ID = "alexon-audax";

export default function Founder() {
  const { data: founder } = useProfile(FOUNDER_PROFILE_ID);
  if (!founder) return null;

  return (
    <section className="mx-auto flex max-w-6xl flex-col items-center gap-12 px-4 pb-24 sm:px-6 lg:flex-row lg:px-8">
      <div className="w-full max-w-sm shrink-0 overflow-hidden rounded-3xl border border-border-default lg:w-2/5">
        <img src={founder.headerImage} alt={founder.name} loading="lazy" className="aspect-4/5 h-full w-full object-cover" />
      </div>
      <div>
        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-brand">Founder</p>
        <h2 className="mb-6 text-3xl font-extrabold tracking-tight text-text-primary md:text-4xl">{founder.name}</h2>
        <p className="mb-8 text-base leading-relaxed text-text-secondary">{founder.shortBio}</p>
        <Link to={`/profile/${founder.id}`} className="btn btn-ghost">
          View profile <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
