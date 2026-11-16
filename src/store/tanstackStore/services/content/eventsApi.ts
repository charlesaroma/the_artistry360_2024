/* Events Service */
// The public News & Events strip on the home page: what the Studio publishes
// in News & Events, newest first. Drafts never leave the Studio.
// Live: `content/events` (published only; the SEO edge function reads it too).
import { mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import { ApiError } from "../api/error";
import type { RequestOptions } from "../api/types";
import { articles } from "./newsApi";

export interface SiteEvent {
  id: string;
  title: string;
  description: string;
  content: string;
  location?: string;
  category: string;
  date: string;
  endDate?: string;
  image: string;
  /** The ticket on sale for this event, when it has one. */
  ticketEventId?: string | null;
  /** An https link to pay for the event, for events with no ticket. */
  paymentUrl?: string | null;
}

export function listEvents({ signal }: RequestOptions = {}): Promise<SiteEvent[]> {
  if (!useMockApi) return http.getArray<SiteEvent>(routes.contentEvents, { signal });
  return mockApi(
    () =>
      articles
        .list()
        .filter((a) => a.status === "Published")
        .sort((a, b) => b.date.localeCompare(a.date))
        .map(({ id, title, excerpt, content, location, category, date, endDate, image, ticketEventId, paymentUrl }) => ({
          id,
          title,
          description: excerpt,
          content: content || excerpt,
          location,
          category,
          date,
          endDate,
          image,
          ticketEventId: ticketEventId ?? null,
          paymentUrl: paymentUrl ?? null,
        })),
    250,
    signal,
  );
}

/** A published event, or null (a draft, a deleted one or a bad link: the page shows "not found"). */
export function getEvent(id: string, { signal }: RequestOptions = {}): Promise<SiteEvent | null> {
  if (!useMockApi) {
    return http.get<SiteEvent>(`${routes.contentEvents}/${encodeURIComponent(id)}`, { signal }).catch((error) => {
      if (error instanceof ApiError && error.status === 404) return null;
      throw error;
    });
  }
  return mockApi(
    () => {
      const a = articles.get(id);
      if (!a || a.status !== "Published") return null;
      return {
        id: a.id,
        title: a.title,
        description: a.excerpt,
        content: a.content || a.excerpt,
        location: a.location,
        category: a.category,
        date: a.date,
        endDate: a.endDate,
        image: a.image,
        ticketEventId: a.ticketEventId ?? null,
        paymentUrl: a.paymentUrl ?? null,
      };
    },
    250,
    signal,
  );
}

