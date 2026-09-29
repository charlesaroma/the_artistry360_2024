/* Talent Roster Service (Studio) */
import { mockApi } from "@/store/tanstackStore/services/api/mock";
import { createCollection } from "../store/collectionStore";
import { talentRoster } from "@/data/studioTalent";

const roster = createCollection("talent", talentRoster, { idPrefix: "T" });

export const listTalent = () => mockApi(roster.list);
export const createTalent = (data) => mockApi(() => roster.create(data));
export const updateTalent = (id, data) => mockApi(() => roster.update(id, data));
export const deleteTalent = (id) => mockApi(() => roster.remove(id));
