/* Event Brief */
import { NavLink } from "react-router-dom";
import { Calendar, ExternalLink, MapPin, Tag } from "lucide-react";

import Icon from "@/components/ui/Icon";
import { formatDateRange } from "@/utils/format";

/** The sticky side column: date, place, category, the call to action and other openings. */
export default function EventBrief({ event }) {
  return (
    <div className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-24">
      {/* Quick Details Card */}
      <div className="p-6 bg-surface-card/80 backdrop-blur-xl border border-border-default rounded-2xl shadow-xl flex flex-col gap-6">
        <h3 className="text-sm font-bold uppercase tracking-widest text-text-primary pb-3 border-b border-border-subtle flex items-center justify-between">
          <span>Event Brief</span>
          <span className="w-2 h-2 rounded-full bg-brand animate-pulse"></span>
        </h3>

        <div className="flex flex-col gap-4 text-xs">
          <div className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-brand shrink-0">
              <Icon icon={Calendar} className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="text-text-muted uppercase font-bold block">Date</span>
              <span className="text-text-primary font-medium text-sm">
                {formatDateRange(event.date, event.endDate)}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-brand shrink-0">
              <Icon icon={MapPin} className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="text-text-muted uppercase font-bold block">Location</span>
              <span className="text-text-primary font-medium text-sm">
                {event.location || "The Artistry360 Studios, Kampala"}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-brand shrink-0">
              <Icon icon={Tag} className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="text-text-muted uppercase font-bold block">Category</span>
              <span className="text-text-primary font-medium text-sm">
                {event.category || "Academy Event"}
              </span>
            </div>
          </div>
        </div>

        {/* Call to Action Button */}
        <div className="pt-2">
          <NavLink
            to="/contact"
            className="w-full py-3.5 px-4 bg-brand hover:bg-brand-light text-surface-primary font-bold text-xs uppercase tracking-widest rounded-xl transition-all shadow-[0_0_20px_color-mix(in_oklab,var(--color-brand)_30%,transparent)] flex items-center justify-center gap-2 cursor-pointer text-center"
          >
            <span>Register / Inquire Now</span>
            <Icon icon={ExternalLink} className="w-3.5 h-3.5" />
          </NavLink>
        </div>
      </div>

      {/* Ongoing Opportunities Card */}
      <div className="p-6 bg-surface-card/40 border border-border-default rounded-2xl flex flex-col gap-4">
        <h4 className="text-xs font-bold uppercase tracking-widest text-text-primary">
          Ongoing Opportunities
        </h4>
        <ul className="flex flex-col gap-3 text-xs text-text-secondary">
          <li className="flex items-start gap-2.5">
            <span className="w-2 h-2 rounded-full bg-success mt-1.5 shrink-0"></span>
            <div>
              <NavLink to="/classes" className="font-bold text-text-primary hover:text-brand transition-colors">
                Registration for new acting intake
              </NavLink>
              <p className="text-text-muted text-[11px] mt-0.5">Enrolments currently open for Term 1</p>
            </div>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="w-2 h-2 rounded-full bg-brand mt-1.5 shrink-0"></span>
            <div>
              <NavLink to="/profile" className="font-bold text-text-primary hover:text-brand transition-colors">
                Actors profiling at The Artistry360
              </NavLink>
              <p className="text-text-muted text-[11px] mt-0.5">Showcase your monologue and portfolio</p>
            </div>
          </li>
        </ul>
      </div>
    </div>
  );
}
