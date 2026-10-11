/* Events Service */
// The public News & Events strip on the home page.
import { mockApi } from "../api/mock";
import type { RequestOptions } from "../api/types";
import { eventsData } from "@/data/newsEvents";

export function listEvents({ signal }: RequestOptions = {}) {
  return mockApi(() => eventsData, 250, signal);
}
