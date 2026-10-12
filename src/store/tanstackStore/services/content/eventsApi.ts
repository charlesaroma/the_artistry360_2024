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
        .map(({ id, title, excerpt, category, date, endDate, image }) => ({ id, title, description: excerpt, category, date, endDate, image })),
    250,
    signal,
  );
}
