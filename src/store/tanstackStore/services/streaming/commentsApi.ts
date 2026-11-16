/* Streaming Comments Service (Studio moderation) */
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { mockApi } from "../api/mock";
import { routes } from "../api/routes";
import type { Id, RequestOptions } from "../api/types";

/**
 * Comments viewers leave on the stream site and the app. Three reports from
 * different members hide one until someone here looks at it; a Content
 * Manager can hide, restore or delete any comment. Live:
 * `GET streaming/studio/comments?status=`, `PATCH`/`DELETE …/:id`
 * (server/src/services/streaming/comments.mjs). The mock has none.
 */
export interface StudioComment {
  id: Id;
  titleId: Id;
  titleName: string;
  author: { id: Id; name: string };
  body: string;
  spoiler: boolean;
  likes: number;
  reports: number;
  hidden: boolean;
  /** Who hid it: enough reports, or the Studio. */
  hiddenBy: "reports" | "studio" | null;
  createdAt: string;
}

export type CommentFilter = "reported" | "hidden" | "all";

const admin = { realm: "admin" as const };

export const listComments = (status: CommentFilter, { signal }: RequestOptions = {}) =>
  !useMockApi ? http.getArray<StudioComment>(routes.studioComments, { ...admin, params: { status }, signal }) : mockApi(() => [] as StudioComment[], 200, signal);

/** Hide, or restore (which clears its reports). */
export const setHidden = (id: Id, hidden: boolean) =>
  !useMockApi ? http.patch<StudioComment>(`${routes.studioComments}/${id}`, { hidden }, admin) : mockApi(() => null);

export const deleteComment = (id: Id) => (!useMockApi ? http.del(`${routes.studioComments}/${id}`, admin) : mockApi(() => null));
