/* Query Cache Persistence */
import { defaultShouldDehydrateQuery } from "@tanstack/react-query";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import type { PersistQueryClientProviderProps } from "@tanstack/react-query-persist-client";

import { DAY } from "./queryClient";

/**
 * Public reads survive a reload and a weak connection: the site opens on what
 * a visitor saw last while it refetches. Only ["site", …] is written.
 * Studio (admin) and voter (member) data is personal or privileged and is
 * never put in storage.
 */
/**
 * `window.localStorage` itself can throw (not just its methods) when a phone blocks site data: some Android
 * browsers and in-app browsers do, and so do privacy settings. Touching it at load must never take the site down:
 * without storage the cache simply lives for this visit.
 */
function usableStorage(): Storage | undefined {
  try {
    const storage = window.localStorage;
    storage.setItem("a360:probe", "1");
    storage.removeItem("a360:probe");
    return storage;
  } catch {
    return undefined;
  }
}

const persister = createAsyncStoragePersister({
  storage: typeof window === "undefined" ? undefined : usableStorage(),
  key: "a360:query-cache",
  throttleTime: 2000,
});

export const persistOptions: PersistQueryClientProviderProps["persistOptions"] = {
  persister,
  maxAge: DAY,
  buster: __APP_BUILD__,
  dehydrateOptions: {
    shouldDehydrateQuery: (query) => defaultShouldDehydrateQuery(query) && query.queryKey[0] === "site" && query.state.data != null,
  },
};
