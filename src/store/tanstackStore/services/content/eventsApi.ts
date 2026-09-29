/* Events Service */
// The public News & Events strip on the home page.
import { mockApi } from "@/store/tanstackStore/services/api/mock";
import type { RequestOptions } from "@/store/tanstackStore/services/api/types";
import { eventsData } from "@/data/newsEvents";

export function listEvents({ signal }: RequestOptions = {}) {
  return mockApi(() => eventsData, 250, signal);
}
