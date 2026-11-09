/* Event Article */
import { Calendar, MapPin } from "lucide-react";

import TicketBar from "@/components/tickets/TicketBar";
import Icon from "@/components/ui/Icon";
import PosterImage from "@/components/ui/PosterImage";
import { eventTiming, formatDateRange } from "@/utils/format";
import EventBrief from "./EventBrief";

const TIMING_TONE = {
  upcoming: "border-brand/30 bg-brand/10 text-brand",
  now: "border-success/30 bg-success-muted text-success",
  past: "border-white/10 bg-white/5 text-text-muted",
};

/**
 * One news item or event as the public reads it: headline, image, story and
 * the brief. The public page and the Studio's preview both render this, so
 * a preview is exactly what will go live. `stickyCta` adds the phone-only
 * "Get tickets" bar (the public page only: the preview lives inside the Studio).
 */
export default function EventArticle({ event, stickyCta = false }) {
  const isEvent = event.category === "Event";
  const timing = isEvent ? eventTiming(event.date, event.endDate) : null;
  // The body is the full story; when it only repeats the summary, show it once.
  const hasStory = Boolean(event.content) && event.content !== event.description;

  return (
    <>
      {/* Headline & Hero Meta */}
      <header className="mb-10 max-w-4xl">
        <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-bold uppercase tracking-widest text-text-muted">
          <span className="flex items-center gap-1.5 text-brand">
            <Icon icon={Calendar} className="h-4 w-4" />
            {formatDateRange(event.date, event.endDate)}
          </span>
          {timing && (
            <span className={`rounded-full border px-2.5 py-0.5 ${TIMING_TONE[timing.state]}`}>{timing.label}</span>
          )}
          {event.location && (
            <span className="flex items-center gap-1.5">
              <Icon icon={MapPin} className="h-3.5 w-3.5" />
              {event.location}
            </span>
          )}
        </div>

        <h1 className="text-balance text-3xl font-black leading-tight tracking-tight text-text-primary sm:text-4xl lg:text-5xl">
          {event.title}
        </h1>
      </header>

      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
        {/* Main column (8 cols) */}
        <div className="flex flex-col gap-8 lg:col-span-8">
          {/* The whole poster, any shape: portrait and square posters are not cropped. */}
          <PosterImage src={event.image} alt={event.title} natural className="w-full rounded-3xl border border-border-default shadow-2xl" />

          {/* The story: the summary as a lead, then the full text when there is one. */}
          <article className="flex max-w-3xl flex-col gap-6">
            <p className="text-lg font-medium leading-relaxed text-text-primary sm:text-xl">{event.description}</p>
            {hasStory && (
              <section aria-labelledby="story-title" className="flex flex-col gap-3 border-t border-border-subtle pt-6">
                <h2 id="story-title" className="text-sm font-bold uppercase tracking-widest text-brand">
                  {isEvent ? "About this event" : "The full story"}
                </h2>
                <div className="whitespace-pre-line text-base leading-8 text-text-secondary">{event.content}</div>
              </section>
            )}
          </article>
        </div>

        <EventBrief event={event} />
      </div>

      {stickyCta && <TicketBar ticketEventId={event.ticketEventId} />}
    </>
  );
}
