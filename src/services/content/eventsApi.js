/* Events Service */
// The public News & Events strip on the home page.
import { mockApi } from "@/api/mock";
import { eventsData } from "@/data/newsEvents";

export function listEvents() {
  return mockApi(() => eventsData);
}
