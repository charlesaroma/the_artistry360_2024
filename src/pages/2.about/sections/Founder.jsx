/* Founder */
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import { useProfile } from "@/store/tanstackStore/queries/site";

// The founder's public talent profile supplies the photo, name and bio.
const FOUNDER_PROFILE_ID = "t-001";

export default function Founder() {
  const { data: founder } = useProfile(FOUNDER_PROFILE_ID);
  // Hidden if that profile is unpublished or missing.
  if (!founder) return null;

  return (
    <section className="shell section-b flex flex-col items-center gap-12 lg:flex-row">
      <div className="w-full max-w-sm shrink-0 overflow-hidden rounded-3xl border border-border-default lg:w-2/5">
        <img src={founder.headerImage} alt={founder.name} loading="lazy" className="aspect-4/5 h-full w-full object-cover" />
      </div>
      <div>
        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-brand">Founder</p>
        <h2 className="text-title mb-6 text-text-primary">{founder.name}</h2>
        <p className="mb-8 text-base leading-relaxed text-text-secondary">{founder.shortBio}</p>
        <Link to={`/profile/${founder.id}`} className="btn btn-ghost">
          View profile <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
