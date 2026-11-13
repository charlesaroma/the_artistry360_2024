/* Event & News Detail Page */
// /events/:id and /news/:id. The story itself is sections/eventDetail
// (shared with the Studio's preview); this page adds the data, Back and Share.
import { useParams, useNavigate, Navigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { useTicketedEvent, useTicketedEvents } from "@/components/tickets/useEventTickets";
import PageLoader from "@/components/ui/PageLoader";
import Icon from "@/components/ui/Icon";
import ShareButton from "@/components/ui/ShareButton";
import EventArticle from "@/components/news/EventArticle";
import MoreEvents from "./sections/eventDetail/MoreEvents";
import { articleSeo } from "@/seo/seo";
import { useSeo } from "@/seo/useSeo";

export default function EventDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: event, isLoading } = useTicketedEvent(id);
  useSeo(event && articleSeo(event));
  // The posts under the story are extra: if they fail to load, the story still shows.
  const { data: allEvents = [] } = useTicketedEvents({ quiet: true });

  if (isLoading) return <PageLoader />;

  // Unknown or unpublished: the public never sees drafts.
  if (!event) {
    return <Navigate to="/#news-section" replace />;
  }

  // More to read: the same kind of post first, then the newest.
  const otherEvents = allEvents
    .filter((item) => item.id !== event.id)
    .sort((a, b) => Number(b.category === event.category) - Number(a.category === event.category))
    .slice(0, 3);
  // Opened from a link or in a new tab there is no page to go back to.
  const back = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate("/#news-section"));

  return (
    // The bottom padding on phones keeps the last lines clear of the pinned Get tickets bar.
    <div className="w-full min-h-screen bg-surface-primary relative flex flex-col page-top section-b z-0 overflow-hidden max-lg:pb-24">
      {/* Ambient Backdrop Glow */}
      <div className="absolute inset-0 w-full h-[650px] z-[-1] overflow-hidden pointer-events-none">
        <img
          src={event.image}
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover opacity-20 blur-3xl transform scale-125"
        />
        <div className="absolute inset-0 bg-linear-to-b from-surface-primary/40 via-surface-primary/80 to-surface-primary"></div>
      </div>

      <div className="shell z-10">
        {/* Top Breadcrumbs & Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <button
            onClick={back}
            className="flex items-center gap-2 text-text-muted hover:text-brand text-xs font-bold uppercase tracking-widest transition-colors cursor-pointer"
          >
            <Icon icon={ArrowLeft} className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-brand/10 border border-brand/30 text-brand rounded-full text-xs font-bold uppercase tracking-widest">
              {event.category || "Event"}
            </span>

            <ShareButton title={event.title} text={event.description} path={`/events/${event.id}`} />
          </div>
        </div>

        <EventArticle event={event} stickyCta />
        <MoreEvents events={otherEvents} />
      </div>
    </div>
  );
}
