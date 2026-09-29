/* Live Classes Service */
import { mockApi } from "@/store/tanstackStore/services/api/mock";
import { createCollection } from "../store/collectionStore";
import { liveClassesSeed } from "@/data/liveClasses";

const classes = createCollection("live-classes", liveClassesSeed, { idPrefix: "live" });

export const listLiveClasses = () =>
  mockApi(() => classes.list().sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt)));
/** Public timetable: upcoming only, soonest first. */
export const listUpcomingClasses = () =>
  mockApi(() =>
    classes
      .list()
      .filter((c) => new Date(c.startsAt).getTime() + c.durationMinutes * 60_000 > Date.now())
      .sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt)),
  );
export const createLiveClass = (data) => mockApi(() => classes.create({ status: "scheduled", ...data }));
export const updateLiveClass = (id, data) => mockApi(() => classes.update(id, data));
export const deleteLiveClass = (id) => mockApi(() => classes.remove(id));

/**
 * The RTMP ingest details a presenter pastes into OBS (MOU 4.3). The real
 * values come from the video provider per class and are shown once.
 */
export function getIngest(id) {
  return mockApi(() => ({
    server: "rtmps://live.example-video-provider.com:443/live",
    streamKey: `sk_${id}_${Math.random().toString(36).slice(2, 14)}`,
  }));
}
