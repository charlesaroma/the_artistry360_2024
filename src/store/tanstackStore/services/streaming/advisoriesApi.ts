/* Streaming Content Warnings Service (realm: admin to write) */
import { ApiError, mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { Id, RequestOptions } from "../api/types";
import { createCollection } from "../store/collectionStore";
import type { Advisory } from "../types";
import { streamingAdvisoriesSeed } from "@/data/streamingAdvisories";

const advisories = createCollection<Advisory>("streaming-advisories", streamingAdvisoriesSeed, { idPrefix: "adv" });

const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Live: `routes.streamingAdvisories` (server/src/services/streaming/terms.mjs): duplicates are 409s.
const admin = { realm: "admin" as const };
const path = (id: Id) => `${routes.streamingAdvisories}/${id}`;

export const listAdvisories = ({ signal }: RequestOptions = {}) =>
  !useMockApi ? http.getArray<Advisory>(routes.streamingAdvisories, { signal }) : mockApi(advisories.list, 250, signal);

function assertUnique(name: string, exceptId?: Id) {
  const taken = advisories.list().some((a) => a.id !== exceptId && a.name.toLowerCase() === name.trim().toLowerCase());
  if (taken) throw new ApiError("That warning already exists.", 409);
}

export const createAdvisory = ({ name }: { name: string }) =>
  !useMockApi ? http.post<Advisory>(routes.streamingAdvisories, { name }, admin) : mockApi(() => {
    assertUnique(name);
    return advisories.create({ name: name.trim(), slug: slugify(name) });
  });

export const updateAdvisory = (id: Id, { name }: { name: string }) =>
  !useMockApi ? http.patch<Advisory>(path(id), { name }, admin) : mockApi(() => {
    assertUnique(name, id);
    return advisories.update(id, { name: name.trim(), slug: slugify(name) });
  });

export const deleteAdvisory = (id: Id) => (!useMockApi ? http.del(path(id), admin) : mockApi(() => advisories.remove(id)));
