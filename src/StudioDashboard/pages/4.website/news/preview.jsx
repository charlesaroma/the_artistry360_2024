/* Studio News Preview */
// /studio/news/:id/preview: the article exactly as the public page shows it
// (the same EventArticle), drafts included, without leaving the Studio. The
// public page only ever serves published items.
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink, Pencil } from "lucide-react";

import PageLoader from "@/components/ui/PageLoader";
import EventArticle from "@/components/news/EventArticle";
import { newsResource, useCollection } from "@/store/tanstackStore/queries/admin";

// The fields the public detail page reads (services/content/eventsApi.ts).
const asEvent = (a) => ({ id: a.id, title: a.title, description: a.excerpt, content: a.content || a.excerpt, location: a.location, category: a.category, date: a.date, endDate: a.endDate, image: a.image });

export default function StudioNewsPreview() {
  const { id } = useParams();
  const news = useCollection(newsResource);
  if (news.isLoading) return <PageLoader className="min-h-[60vh]" />;
  const article = news.items.find((a) => a.id === id);
  const live = article?.status === "Published";

  return (
    <div className="mx-auto w-full max-w-7xl">
      {/* Preview Bar: back, whether it is live, and Edit or Open live page. */}
      <div className="sticky top-16 z-20 -mx-4 mb-8 flex flex-wrap items-center gap-3 border-b border-border-subtle bg-surface-primary/90 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6">
        <Link to="/studio/news" className="inline-flex min-h-11 items-center gap-2 text-xs font-bold uppercase tracking-widest text-text-muted hover:text-brand">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> News & Events
        </Link>
        {article && (
          <>
            <span className={`rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-widest ${live ? "border-success/30 bg-success/10 text-success" : "border-warning/30 bg-warning/10 text-warning"}`}>
              {live ? "Live on the website" : `${article.status}: not on the website yet`}
            </span>
            <span className="ml-auto flex gap-2">
              <Link to={`/studio/news?edit=${article.id}`} className="btn btn-ghost min-h-11 px-4">
                <Pencil className="h-4 w-4" aria-hidden="true" /> Edit
              </Link>
              {live && (
                <a href={`/events/${article.id}`} target="_blank" rel="noopener noreferrer" className="btn btn-primary min-h-11 px-4">
                  <ExternalLink className="h-4 w-4" aria-hidden="true" /> Open live page
                </a>
              )}
            </span>
          </>
        )}
      </div>

      {article ? (
        <EventArticle event={asEvent(article)} />
      ) : (
        <p className="rounded-2xl border border-dashed border-border-default p-10 text-center text-sm text-text-muted">This article no longer exists.</p>
      )}
    </div>
  );
}
