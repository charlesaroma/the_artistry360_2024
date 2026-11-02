/* Option Lists Service (realm: admin to write) */
// The editable lists behind Studio dropdowns. A form's "+ Add" saves here and
// the new value is selected at once. Live: `GET/POST studio/options/:list`.
import { ApiError, mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { RequestOptions } from "../api/types";
import { createDocument } from "../store/collectionStore";
import type { OptionListKey, OptionLists } from "../types";
import { optionListsSeed } from "@/data/optionLists";

/** Services only: talent and gallery read their lists from here. */
export const optionStore = createDocument<OptionLists>("option-lists", optionListsSeed);

const ADDED_GROUP = "Other";

export const allDisciplines = (lists = optionStore.get()) => lists.disciplineGroups.flatMap((g) => g.roles);

export const getOptionLists = ({ signal }: RequestOptions = {}) =>
  !useMockApi ? http.get<OptionLists>(routes.studioOptions, { realm: "admin", signal }) : mockApi(optionStore.get, 150, signal);

/**
 * Adds a value to a list and returns the value to select. Adding one that
 * exists in any letter case returns the existing spelling instead of a copy.
 */
export function addOption(list: OptionListKey, raw: string) {
  if (!useMockApi) return http.post<{ value: string }>(`${routes.studioOptions}/${list}`, { value: raw }, { realm: "admin" }).then((r) => r.value);
  return mockApi(() => {
    const value = raw.trim().replace(/\s+/g, " ");
    if (!value) throw new ApiError("Type a name first.", 422);
    if (value.length > 40) throw new ApiError("Keep it under 40 characters.", 422);
    const lists = optionStore.get();
    const same = (v: string) => v.toLowerCase() === value.toLowerCase();

    if (list === "disciplines") {
      const existing = allDisciplines(lists).find(same);
      if (existing) return existing;
      const groups = lists.disciplineGroups.some((g) => g.label === ADDED_GROUP)
        ? lists.disciplineGroups.map((g) => (g.label === ADDED_GROUP ? { ...g, roles: [...g.roles, value] } : g))
        : [...lists.disciplineGroups, { label: ADDED_GROUP, roles: [value] }];
      optionStore.update({ disciplineGroups: groups });
      return value;
    }

    const existing = lists[list].find(same);
    if (existing) return existing;
    // "Other" stays last where a list has it.
    const items = lists[list];
    const other = items.findIndex((v) => v === "Other" || v === "Outside Uganda");
    const next = other === -1 ? [...items, value] : [...items.slice(0, other), value, ...items.slice(other)];
    optionStore.update({ [list]: next } as Partial<OptionLists>);
    return value;
  });
}
