/* Event Article */
import { Calendar, Compass, MapPin, Sparkles, Users } from "lucide-react";

import Icon from "@/components/ui/Icon";
import { formatDateRange } from "@/utils/format";
import EventBrief from "./EventBrief";

/**
 * One news item or event as the public reads it: headline, image, story and
 * the brief. The public page and the Studio's preview both render this, so
 * a preview is exactly what will go live.
 */
export default function EventArticle({ event }) {
  return (
    <>
      {/* ─── Headline & Hero Meta ─── */}
      <div className="max-w-4xl mb-12">
        <div className="flex items-center gap-3 text-text-muted text-xs font-bold uppercase tracking-widest mb-3">
          <span className="flex items-center gap-1.5 text-brand">
            <Icon icon={Calendar} className="w-4 h-4" />
            {formatDateRange(event.date, event.endDate)}
          </span>
          {event.location && (
            <>
              <span className="opacity-30">•</span>
              <span className="flex items-center gap-1.5">
                <Icon icon={MapPin} className="w-3.5 h-3.5" />
                {event.location}
              </span>
            </>
          )}
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-text-primary tracking-tight leading-tight">
          {event.title}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Main column (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          {/* Featured Image */}
          <div className="w-full h-80 sm:h-[420px] md:h-[480px] rounded-3xl overflow-hidden border border-border-default shadow-2xl relative bg-surface-card group">
            <img
              src={event.image}
              alt={event.title}
              className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-linear-to-t from-surface-primary/70 via-transparent to-transparent"></div>
            <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between text-xs text-text-secondary">
              <span className="px-3 py-1 bg-surface-primary/80 backdrop-blur-md rounded-full border border-white/10 font-mono font-bold text-brand">
                ID: {event.id}
              </span>
            </div>
          </div>

          {/* Lead Excerpt */}
          <div className="p-6 sm:p-8 bg-surface-card/60 backdrop-blur-xl border border-border-default rounded-2xl">
            <h2 className="text-xs font-bold uppercase tracking-widest text-brand mb-2">
              Overview & Purpose
            </h2>
            <p className="text-text-primary text-base sm:text-lg leading-relaxed font-medium">
              {event.description}
            </p>
          </div>

          {/* Full Story / Body */}
          {event.content && event.content !== event.description ? (
            <div className="p-6 sm:p-8 bg-surface-card/40 backdrop-blur-md border border-border-subtle rounded-2xl flex flex-col gap-4">
              <h3 className="text-sm font-bold uppercase tracking-widest text-text-primary">
                Detailed Information
              </h3>
              <div className="text-text-secondary text-sm sm:text-base leading-relaxed whitespace-pre-line">
                {event.content}
              </div>
            </div>
          ) : null}

          {/* What to Expect / Key Highlights */}
          <div className="p-6 sm:p-8 bg-surface-card/40 border border-border-subtle rounded-2xl">
            <h3 className="text-sm font-bold uppercase tracking-widest text-text-primary mb-6 flex items-center gap-2">
              <Icon icon={Sparkles} className="w-4 h-4 text-brand" />
              <span>What to Expect</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-surface-primary/60 border border-border-subtle rounded-xl flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-brand/10 border border-brand/20 flex items-center justify-center text-brand shrink-0">
                  <Icon icon={Users} className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-text-primary">Industry Mentorship</h4>
                  <p className="text-xs text-text-muted mt-1 leading-relaxed">
                    Direct training and networking with seasoned casting directors and directors.
                  </p>
                </div>
              </div>

              <div className="p-4 bg-surface-primary/60 border border-border-subtle rounded-xl flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-brand/10 border border-brand/20 flex items-center justify-center text-brand shrink-0">
                  <Icon icon={Compass} className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-text-primary">Hands-on Experience</h4>
                  <p className="text-xs text-text-muted mt-1 leading-relaxed">
                    Immersive live sessions, on-camera scene work, and individual performance evaluation.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <EventBrief event={event} />
      </div>
    </>
  );
}
