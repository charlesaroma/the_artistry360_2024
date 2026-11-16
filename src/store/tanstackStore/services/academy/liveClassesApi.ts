/* Live Classes Service */
// Live: `academy/live-classes` (server/src/services/academy/liveClasses.mjs).
import { mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { Id, RequestOptions } from "../api/types";
import { createCollection, type NewRow } from "../store/collectionStore";
import type { ClassPlayback, ClassTimetable, Ingest, LiveClass } from "../types";
import { liveClassesSeed } from "@/data/liveClasses";

const classes = createCollection<LiveClass>("live-classes", liveClassesSeed as LiveClass[], { idPrefix: "live" });

const bySoonest = (a: LiveClass, b: LiveClass) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime();

const admin = { realm: "admin" as const };
const path = (id: Id) => `${routes.liveClasses}/${id}`;

/* Studio (realm: admin) */
export const listLiveClasses = ({ signal }: RequestOptions = {}) =>
  !useMockApi ? http.getArray<LiveClass>(routes.liveClasses, { ...admin, signal }) : mockApi(() => classes.list().sort(bySoonest), 250, signal);

/** Public timetable: classes not yet over (and any live now), soonest first; then recent recordings. */
export const getTimetable = ({ signal }: RequestOptions = {}): Promise<ClassTimetable> =>
  !useMockApi
    ? http.get<ClassTimetable>(routes.classTimetable, { signal })
    : mockApi(
        () => ({
          upcoming: classes
            .list()
            .filter((c) => new Date(c.startsAt).getTime() + c.durationMinutes * 60_000 > Date.now())
            .sort(bySoonest)
            .map((c) => ({ ...c, watch: null })),
          replays: [],
        }),
        250,
        signal,
      );

/**
 * A link to watch a class now: free classes only until memberships exist
 * (403 members_only), and only while it's live or once its recording is in
 * (409 not_live). Never cached: a signed link expires.
 */
export const getClassPlayback = (id: Id, { signal }: RequestOptions = {}): Promise<ClassPlayback> =>
  !useMockApi
    ? http.get<ClassPlayback>(`${path(id)}/watch`, { signal })
    : // Demo: Mux's public test stream.
      mockApi(() => ({ kind: "replay" as const, url: "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8" }), 250, signal);

export const createLiveClass = (data: Partial<NewRow<LiveClass>>) =>
  !useMockApi ? http.post<LiveClass>(routes.liveClasses, data, admin) : mockApi(() => classes.create({ status: "scheduled", ...data } as NewRow<LiveClass>));
export const updateLiveClass = (id: Id, data: Partial<LiveClass>) =>
  !useMockApi ? http.patch<LiveClass>(path(id), data, admin) : mockApi(() => classes.update(id, data));
export const deleteLiveClass = (id: Id) => (!useMockApi ? http.del(path(id), admin) : mockApi(() => classes.remove(id)));

/**
 * The RTMP ingest details a presenter pastes into OBS (MOU 4.3). The real
 * values come from the video provider per class and are shown once, so they
 * are never cached (admin only). Live, the API answers 503
 * `video_provider_not_configured` until a provider is connected.
 */
export function getIngest(id: Id, { signal }: RequestOptions = {}): Promise<Ingest> {
  if (!useMockApi) return http.get<Ingest>(`${path(id)}/ingest`, { ...admin, signal });
  return mockApi(() => ({
    server: "rtmps://live.example-video-provider.com:443/live",
    streamKey: `sk_${id}_${Math.random().toString(36).slice(2, 14)}`,
  }), 250, signal);
}
