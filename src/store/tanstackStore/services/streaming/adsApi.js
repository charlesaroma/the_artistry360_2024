/* Ad Settings Service */
import { mockApi } from "@/store/tanstackStore/services/api/mock";
import { createDocument } from "../store/collectionStore";
import { adSettingsSeed } from "@/data/adSettings";

const settings = createDocument("ad-settings", adSettingsSeed);

export const getAdSettings = () => mockApi(settings.get);
export const updateAdSettings = (patch) => mockApi(() => settings.update(patch));
