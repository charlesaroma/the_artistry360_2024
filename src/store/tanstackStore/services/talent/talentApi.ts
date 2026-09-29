/* Talent Roster Service (Studio, realm: staff; carries real names) */
import { mockApi } from "@/store/tanstackStore/services/api/mock";
import type { Id, RequestOptions } from "@/store/tanstackStore/services/api/types";
import { createCollection, type NewRow } from "../store/collectionStore";
import type { Talent } from "../types";
import { talentRoster } from "@/data/studioTalent";

const roster = createCollection<Talent>("talent", talentRoster, { idPrefix: "T" });

export const listTalent = ({ signal }: RequestOptions = {}) => mockApi(roster.list, 250, signal);
export const createTalent = (data: NewRow<Talent>) => mockApi(() => roster.create(data));
export const updateTalent = (id: Id, data: Partial<Talent>) => mockApi(() => roster.update(id, data));
export const deleteTalent = (id: Id) => mockApi(() => roster.remove(id));
