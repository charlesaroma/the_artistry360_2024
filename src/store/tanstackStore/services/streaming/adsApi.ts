/* Ad Settings Service (realm: staff to write; the stream site reads it) */
import { mockApi } from "@/store/tanstackStore/services/api/mock";
import type { RequestOptions } from "@/store/tanstackStore/services/api/types";
import { createDocument, type DocumentPatch } from "../store/collectionStore";
import type { AdSettings } from "../types";
import { adSettingsSeed } from "@/data/adSettings";

const settings = createDocument<AdSettings>("ad-settings", adSettingsSeed);

export const getAdSettings = ({ signal }: RequestOptions = {}) => mockApi(settings.get, 250, signal);
export const updateAdSettings = (patch: DocumentPatch<AdSettings>) => mockApi(() => settings.update(patch));
