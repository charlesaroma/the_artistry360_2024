/* Live Classes Service */
import { mockApi } from "@/store/tanstackStore/services/api/mock";
import type { Id, RequestOptions } from "@/store/tanstackStore/services/api/types";
import { createCollection, type NewRow } from "../store/collectionStore";
import type { Ingest, LiveClass } from "../types";
import { liveClassesSeed } from "@/data/liveClasses";

const classes = createCollection<LiveClass>("live-classes", liveClassesSeed as LiveClass[], { idPrefix: "live" });

const bySoonest = (a: LiveClass, b: LiveClass) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime();

/* Studio (realm: admin) */
export const listLiveClasses = ({ signal }: RequestOptions = {}) =>
  mockApi(() => classes.list().sort(bySoonest), 250, signal);

/** Public timetable: upcoming only, soonest first. */
export const listUpcomingClasses = ({ signal }: RequestOptions = {}) =>
  mockApi(
    () =>
      classes
        .list()
        .filter((c) => new Date(c.startsAt).getTime() + c.durationMinutes * 60_000 > Date.now())
        .sort(bySoonest),
    250,
    signal,
  );
export const createLiveClass = (data: Partial<NewRow<LiveClass>>) =>
  mockApi(() => classes.create({ status: "scheduled", ...data } as NewRow<LiveClass>));
export const updateLiveClass = (id: Id, data: Partial<LiveClass>) => mockApi(() => classes.update(id, data));
export const deleteLiveClass = (id: Id) => mockApi(() => classes.remove(id));

/**
 * The RTMP ingest details a presenter pastes into OBS (MOU 4.3). The real
 * values come from the video provider per class and are shown once, so they
 * are never cached (admin only).
 */
export function getIngest(id: Id, { signal }: RequestOptions = {}): Promise<Ingest> {
  return mockApi(() => ({
    server: "rtmps://live.example-video-provider.com:443/live",
    streamKey: `sk_${id}_${Math.random().toString(36).slice(2, 14)}`,
  }), 250, signal);
}
