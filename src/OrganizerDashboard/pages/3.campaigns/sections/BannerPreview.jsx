/* Banner Preview */
import { ImageOff } from "lucide-react";

import { day } from "@/OrganizerDashboard/lib/campaignState";

/** The campaign's card on /voting, as it will look with the values being edited. */
export default function BannerPreview({ values, campaign }) {
  return (
    <figure className="flex flex-col gap-3">
      <figcaption className="text-xs font-bold uppercase tracking-widest text-text-secondary">Preview on /voting</figcaption>
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-surface-card">
        <div className="relative aspect-video bg-surface-elevated">
          {values.image ? <img src={values.image} alt="" className="h-full w-full object-cover" /> : <span className="grid h-full place-items-center text-text-muted"><ImageOff className="h-8 w-8" aria-hidden="true" /><span className="sr-only">No banner yet</span></span>}
          {values.category && <span className="absolute left-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-white">{values.category}</span>}
        </div>
        <div className="flex flex-col gap-2 p-4">
          <p className="font-bold text-text-primary">{values.title || "Your campaign title"}</p>
          <p className="line-clamp-2 text-sm text-text-secondary">{values.description || "A line about what people are voting for."}</p>
          <p className="flex items-center gap-2 text-xs text-text-muted">
            {(values.logo || campaign.logo) && <img src={values.logo || campaign.logo} alt="" className="h-5 w-5 rounded-full object-cover" />}
            {campaign.organizer} · {day(values.startDate)} – {day(values.endDate)}
          </p>
        </div>
      </div>
    </figure>
  );
}
