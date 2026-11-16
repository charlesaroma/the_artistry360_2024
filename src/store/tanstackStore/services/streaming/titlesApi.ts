/* Streaming Titles Service */
import { ApiError, mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { Id, RequestOptions } from "../api/types";
import { createCollection } from "../store/collectionStore";
import type { Caption, Episode, Season, Title, TitleTrailer, TitleVideo } from "../types";
import { streamingTitlesSeed } from "@/data/streamingTitles";

const titles = createCollection<Title>("streaming-titles:3", streamingTitlesSeed as Title[], { idPrefix: "ttl" });

const stamp = <T extends object>(data: T) => ({ ...data, updatedAt: new Date().toISOString() });

// Stands in for the provider's signed HLS URL until the API hands one out.
const DEMO_HLS = "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8";

/* Studio (realm: admin); the stream site reads published titles only */

// Live: `streaming/titles` (server/src/services/streaming/titles.mjs). The Studio
// reads every title under `streaming/studio/titles`; writes go to `streaming/titles`.
// The API sets videos and trailers only from uploads, never from a form.
const admin = { realm: "admin" as const };
const path = (id: Id) => `${routes.streamingTitles}/${id}`;

export const listTitles = ({ signal }: RequestOptions = {}) =>
  !useMockApi ? http.getArray<Title>(routes.studioTitles, { ...admin, signal }) : mockApi(titles.list, 250, signal);

export function getTitle(id: Id, { signal }: RequestOptions = {}) {
  if (!useMockApi) return http.get<Title>(`${routes.studioTitles}/${id}`, { ...admin, signal });
  return mockApi(() => {
    const title = titles.get(id);
    if (!title) throw new ApiError("Title not found.", 404);
    return title;
  }, 250, signal);
}

/** A new title starts as a draft with no video; the upload attaches one. */
export function createTitle(data: Partial<Title> & { title: string }) {
  if (!useMockApi) return http.post<Title>(routes.streamingTitles, data, admin);
  return mockApi(() =>
    titles.create(
      stamp<Omit<Title, "id">>({
        type: "film",
        synopsis: "",
        description: "",
        categoryIds: [],
        language: "English",
        ageRating: "PG",
        releaseYear: new Date().getFullYear(),
        cast: [],
        crew: [],
        poster: "",
        backdrop: "",
        video: { status: "none" },
        access: { tier: "subscription", priceUGX: 0 },
        publishStatus: "draft",
        releaseAt: null,
        featured: false,
        views: 0,
        ...data,
      }),
    ),
  );
}

export const updateTitle = (id: Id, data: Partial<Title>) =>
  !useMockApi ? http.patch<Title>(path(id), data, admin) : mockApi(() => titles.update(id, stamp(data)));
export const deleteTitle = (id: Id) => (!useMockApi ? http.del(path(id), admin) : mockApi(() => titles.remove(id)));

/** How many titles match; lets the types service refuse to orphan titles. */
export const countTitles = (predicate: (title: Title) => boolean) => titles.list().filter(predicate).length;

/** Live, the API sets each upload step itself (uploadsApi.ts); removing a video is all the Studio asks for here. */
const uploadsOnly = () => Promise.reject(new ApiError("The API sets a video from its upload.", 409, { code: "set_by_upload" }));

/** Patches only the video block, leaving edits made meanwhile untouched. */
export function setTitleVideo(id: Id, video: Partial<TitleVideo>) {
  if (!useMockApi) return video.status === "none" ? http.del<Title>(`${path(id)}/video`, admin) : uploadsOnly();
  return mockApi(() => {
    const current = titles.get(id);
    if (!current) return null;
    return titles.update(id, stamp({ video: { ...current.video, ...video } }));
  }, 0);
}

/**
 * Patches the trailer the same way, at each upload step. A ready trailer gets
 * its playback URL (the mock uses the demo stream) and autoplays in the stream
 * site's hero unless switched off; removing one clears it.
 */
export function setTitleTrailer(id: Id, trailer: Partial<TitleTrailer>) {
  if (!useMockApi) {
    if (trailer.status === "none") return http.del<Title>(`${path(id)}/trailer`, admin);
    if (trailer.autoplay !== undefined && trailer.status === undefined) return http.patch<Title>(`${path(id)}/trailer`, { autoplay: trailer.autoplay }, admin);
    return uploadsOnly();
  }
  return mockApi(() => {
    const current = titles.get(id);
    if (!current) return null;
    const before: TitleTrailer = current.trailer ?? { status: "none", playbackUrl: "", autoplay: true };
    const next: TitleTrailer = { ...before, ...trailer };
    if (trailer.status === "ready" && !next.playbackUrl) next.playbackUrl = DEMO_HLS;
    if (trailer.status === "none") Object.assign(next, { playbackUrl: "", assetId: undefined, fileName: undefined, size: undefined, duration: undefined });
    return titles.update(id, stamp({ trailer: next }));
  }, 0);
}

/* Series: seasons of episodes, each episode with its own upload.
   Live: POST streaming/titles/:id/seasons, PATCH/DELETE …/seasons/:n,
   POST …/seasons/:n/episodes, PATCH/DELETE …/episodes/:episodeId. Each
   answers with the whole title. */

/** A new series: no video of its own, one empty season to start. */
export const createSeries = (data: Partial<Title> & { title: string }) =>
  createTitle({ type: "series", format: "series", seasons: [{ number: 1, title: "Season 1", episodes: [] }], ...data });

/** Runs `change` on a copy of the series' seasons and saves the result. */
function withSeasons(titleId: Id, change: (seasons: Season[]) => Season[] | void) {
  const current = titles.get(titleId);
  if (!current) throw new ApiError("Series not found.", 404);
  if (current.format !== "series") throw new ApiError("That title is a film, not a series.", 409);
  const seasons: Season[] = structuredClone(current.seasons ?? []);
  const next = change(seasons) ?? seasons;
  next.sort((a, b) => a.number - b.number).forEach((season) => season.episodes.sort((a, b) => a.number - b.number));
  return titles.update(titleId, stamp({ seasons: next }));
}

const findEpisode = (seasons: Season[], episodeId: Id) => {
  for (const season of seasons) {
    const episode = season.episodes.find((e) => e.id === episodeId);
    if (episode) return { season, episode };
  }
  throw new ApiError("Episode not found.", 404);
};

export const addSeason = (titleId: Id) =>
  !useMockApi ? http.post<Title>(`${path(titleId)}/seasons`, undefined, admin) : mockApi(() =>
    withSeasons(titleId, (seasons) => {
      const number = Math.max(0, ...seasons.map((s) => s.number)) + 1;
      seasons.push({ number, title: `Season ${number}`, episodes: [] });
    }),
  );

export const renameSeason = (titleId: Id, number: number, title: string) =>
  !useMockApi ? http.patch<Title>(`${path(titleId)}/seasons/${number}`, { title }, admin) : mockApi(() =>
    withSeasons(titleId, (seasons) => {
      const season = seasons.find((s) => s.number === number);
      if (season) season.title = title.trim() || `Season ${number}`;
    }),
  );

/** Only an empty season can go, so episodes are never lost by accident. */
export const removeSeason = (titleId: Id, number: number) =>
  !useMockApi ? http.del<Title>(`${path(titleId)}/seasons/${number}`, admin) : mockApi(() =>
    withSeasons(titleId, (seasons) => {
      const season = seasons.find((s) => s.number === number);
      if (season?.episodes.length) throw new ApiError("Delete or move this season's episodes first.", 409);
      return seasons.filter((s) => s.number !== number);
    }),
  );

export type EpisodeInput = Pick<Episode, "number" | "title" | "synopsis" | "still"> & Partial<Pick<Episode, "intro" | "releaseAt">>;

function checkEpisode(season: Season, data: Partial<EpisodeInput>, ownId?: Id) {
  if (data.title !== undefined && !data.title.trim()) throw new ApiError("Give the episode a title.", 422);
  if (data.number !== undefined && season.episodes.some((e) => e.number === data.number && e.id !== ownId)) {
    throw new ApiError(`Season ${season.number} already has an episode ${data.number}.`, 409);
  }
  if (data.intro && data.intro.end <= data.intro.start) throw new ApiError("The intro must end after it starts.", 422);
}

/** Adds an episode (no video yet; the upload attaches it). */
export const addEpisode = (titleId: Id, seasonNo: number, data: EpisodeInput) =>
  !useMockApi ? http.post<{ title: Title; episodeId: Id }>(`${path(titleId)}/seasons/${seasonNo}/episodes`, data, admin) : mockApi(() => {
    const id = `ep_${Date.now().toString(36)}`;
    const updated = withSeasons(titleId, (seasons) => {
      const season = seasons.find((s) => s.number === seasonNo);
      if (!season) throw new ApiError("Season not found.", 404);
      checkEpisode(season, data);
      season.episodes.push({ id, video: { status: "none" }, playbackUrl: "", intro: null, releaseAt: null, ...data, title: data.title.trim() });
    });
    return { title: updated, episodeId: id };
  });

export const updateEpisode = (titleId: Id, episodeId: Id, data: Partial<EpisodeInput>) =>
  !useMockApi ? http.patch<Title>(`${path(titleId)}/episodes/${episodeId}`, data, admin) : mockApi(() =>
    withSeasons(titleId, (seasons) => {
      const { season, episode } = findEpisode(seasons, episodeId);
      checkEpisode(season, data, episodeId);
      Object.assign(episode, data);
    }),
  );

export const deleteEpisode = (titleId: Id, episodeId: Id) =>
  !useMockApi ? http.del<Title>(`${path(titleId)}/episodes/${episodeId}`, admin) : mockApi(() =>
    withSeasons(titleId, (seasons) => {
      const { season } = findEpisode(seasons, episodeId);
      season.episodes = season.episodes.filter((e) => e.id !== episodeId);
    }),
  );

/**
 * Patches one episode's video block (the uploads dock calls this at each
 * step). A ready episode gets its playback URL; the mock uses the demo stream.
 */
export function setEpisodeVideo(titleId: Id, episodeId: Id, video: Partial<TitleVideo>) {
  if (!useMockApi) return video.status === "none" ? http.del<Title>(`${path(titleId)}/episodes/${episodeId}/video`, admin) : uploadsOnly();
  return mockApi(() => {
    try {
      return withSeasons(titleId, (seasons) => {
        const { episode } = findEpisode(seasons, episodeId);
        episode.video = { ...episode.video, ...video };
        if (video.status === "ready" && !episode.playbackUrl) episode.playbackUrl = DEMO_HLS;
      });
    } catch {
      return null; // deleted while uploading: nothing to patch
    }
  }, 0);
}

/**
 * A link to watch a title's video (or an episode's) from the Studio, drafts
 * and unreleased episodes too: the same locked HLS viewers get, good for a
 * few hours. Live: `POST streaming/studio/playback`. The mock plays the demo stream.
 */
export function previewPlayback({ titleId, episodeId = null }: { titleId: Id; episodeId?: Id | null }, { signal }: RequestOptions = {}) {
  if (!useMockApi) return http.post<{ url: string; expiresAt: string; duration: number }>(routes.studioPlayback, { titleId, episodeId }, { ...admin, signal });
  return mockApi(() => ({ url: DEMO_HLS, expiresAt: new Date(Date.now() + 6 * 3600_000).toISOString(), duration: 0 }), 200, signal);
}

/**
 * Captions: one WebVTT file per language, on a film or an episode. The file's
 * text goes up (an .srt is turned into WebVTT by the API) and lands in Spaces.
 * Live: `PUT streaming/titles/:id[/episodes/:episodeId]/captions/:lang`
 * `{ label, text }`, `DELETE` the same. The mock keeps the text inline.
 */
const captionsPath = (titleId: Id, episodeId: Id | null | undefined, lang: string) =>
  `${path(titleId)}${episodeId ? `/episodes/${episodeId}` : ""}/captions/${encodeURIComponent(lang)}`;

export function setCaptions({ titleId, episodeId = null, lang, label, text }: { titleId: Id; episodeId?: Id | null; lang: string; label: string; text: string }) {
  if (!useMockApi) return http.put<Title>(captionsPath(titleId, episodeId, lang), { label, text }, admin);
  return mockApi(() => {
    const src = `data:text/vtt;charset=utf-8,${encodeURIComponent(text)}`;
    const put = (list: Caption[] = []) => [...list.filter((c) => c.lang !== lang), { lang, label, src }];
    if (!episodeId) return titles.update(titleId, stamp({ captions: put(titles.get(titleId)?.captions) }));
    return withSeasons(titleId, (seasons) => {
      const { episode } = findEpisode(seasons, episodeId);
      episode.captions = put(episode.captions);
    });
  });
}

export function removeCaptions({ titleId, episodeId = null, lang }: { titleId: Id; episodeId?: Id | null; lang: string }) {
  if (!useMockApi) return http.del<Title>(captionsPath(titleId, episodeId, lang), admin);
  return mockApi(() => {
    if (!episodeId) return titles.update(titleId, stamp({ captions: (titles.get(titleId)?.captions ?? []).filter((c) => c.lang !== lang) }));
    return withSeasons(titleId, (seasons) => {
      const { episode } = findEpisode(seasons, episodeId);
      episode.captions = (episode.captions ?? []).filter((c) => c.lang !== lang);
    });
  });
}
