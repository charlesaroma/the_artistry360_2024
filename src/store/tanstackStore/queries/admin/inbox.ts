/* Studio Inbox Queries */
import { queryOptions, useMutation, useQuery } from "@tanstack/react-query";

import * as api from "../../services/studio/inboxApi";
import type { Id } from "../../services/api/types";
import { adminRoot } from "../keys";

export type { Inbox, StudioNotification } from "../../services/studio/inboxApi";

/** ["admin", "inbox"]: the server's live update for a new notification refreshes this. */
export const inboxQueries = {
  list: () => queryOptions({ queryKey: [...adminRoot, "inbox"] as const, queryFn: ({ signal }) => api.getInbox({ signal }), meta: { label: "your notifications" } }),
};

// Without live updates (VITE_REALTIME_URL unset), a new one still shows within a minute.
export const useInbox = () => useQuery({ ...inboxQueries.list(), refetchInterval: 60_000 });

export const useMarkInboxRead = () =>
  useMutation({ mutationFn: (ids?: Id[]) => api.markInboxRead(ids), meta: { invalidates: [inboxQueries.list().queryKey] } });
