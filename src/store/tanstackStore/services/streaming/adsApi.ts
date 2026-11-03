/* Ad Settings Service (realm: admin to write; the stream site reads it) */
import { mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { RequestOptions } from "../api/types";
import { createDocument, type DocumentPatch } from "../store/collectionStore";
import type { AdSettings } from "../types";
import { adSettingsSeed } from "@/data/adSettings";

const settings = createDocument<AdSettings>("ad-settings", adSettingsSeed);

// Live: `routes.streamingAds` (server/src/services/streaming/settings.mjs); a section sent alone is merged into what's saved.
const admin = { realm: "admin" as const };

export const getAdSettings = ({ signal }: RequestOptions = {}) =>
  !useMockApi ? http.get<AdSettings>(routes.streamingAds, { ...admin, signal }) : mockApi(settings.get, 250, signal);
export const updateAdSettings = (patch: DocumentPatch<AdSettings>) =>
  !useMockApi ? http.patch<AdSettings>(routes.streamingAds, patch, admin) : mockApi(() => settings.update(patch));
