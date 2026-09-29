/* Reels Service (realm: admin to write; the stream site reads published reels) */
import { mockApi } from "@/store/tanstackStore/services/api/mock";
import type { Id, RequestOptions } from "@/store/tanstackStore/services/api/types";
import { createCollection, type NewRow } from "../store/collectionStore";
import type { Reel } from "../types";
import { streamingReelsSeed } from "@/data/streamingReels";

const reels = createCollection<Reel>("streaming-reels", streamingReelsSeed as Reel[], { idPrefix: "reel" });

// Until the provider cuts clips, a reel plays its title's stream; the API will
// derive this from the title's video asset instead of storing it.
const DEMO_HLS = "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8";

/** At most one featured reel: featuring one un-features the rest. */
function unfeatureOthers(id: Id | null) {
  for (const r of reels.list()) if (r.featured && r.id !== id) reels.update(r.id, { featured: false });
}

export const listReels = ({ signal }: RequestOptions = {}) =>
  mockApi(() => reels.list().sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()), 250, signal);

export const createReel = (data: Omit<NewRow<Reel>, "playbackUrl" | "views" | "likes" | "publishedAt"> & Partial<Reel>) =>
  mockApi(() => {
    const row = reels.create({ views: 0, likes: 0, playbackUrl: DEMO_HLS, publishedAt: new Date().toISOString(), ...data } as NewRow<Reel>);
    if (row.featured) unfeatureOthers(row.id);
    return row;
  });

export const updateReel = (id: Id, data: Partial<Reel>) =>
  mockApi(() => {
    const row = reels.update(id, data);
    if (data.featured) unfeatureOthers(id);
    return row;
  });

export const deleteReel = (id: Id) => mockApi(() => reels.remove(id));
