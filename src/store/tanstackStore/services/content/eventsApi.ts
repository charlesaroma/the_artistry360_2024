/* Events Service */
// The public News & Events strip on the home page: what the Studio publishes
// in News & Events, newest first. Drafts never leave the Studio.
import { mockApi } from "../api/mock";
import type { RequestOptions } from "../api/types";
import { articles } from "./newsApi";

export function listEvents({ signal }: RequestOptions = {}) {
  return mockApi(
    () =>
      articles
        .list()
        .filter((a) => a.status === "Published")
        .sort((a, b) => b.date.localeCompare(a.date))
        .map(({ id, title, excerpt, content, location, category, date, endDate, image }) => ({
          id,
          title,
          description: excerpt,
          content: content || excerpt,
          location,
          category,
          date,
          endDate,
          image,
        })),
    250,
    signal,
  );
}

export function getEvent(id: string, { signal }: RequestOptions = {}) {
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
      };
    },
    250,
    signal,
  );
}

