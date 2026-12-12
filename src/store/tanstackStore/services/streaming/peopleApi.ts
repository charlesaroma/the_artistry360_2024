/* Streaming People Service (realm: admin) */
// The saved cast & crew list: the people the Studio credits again and again, picked in a title's Cast and Crew
// instead of typed each time. Credits on a title stay `{ name, role }` copies, so this list never changes a
// published title. Live: `routes.streamingPeople` (docs/12, streaming); names are unique (any letter case), 409.
import { ApiError, mockApi } from "../api/mock";
import { http } from "../api/client";
import { streamingPeople, useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { Id, RequestOptions } from "../api/types";
import { createCollection } from "../store/collectionStore";
import type { Credit, Person } from "../types";
import { streamingTitlesSeed } from "@/data/streamingTitles";

type PersonInput = Omit<Person, "id">;

/** The demo list starts with everyone already credited on the demo titles. */
function seedPeople(): Person[] {
  const byName = new Map<string, Person>();
  const add = (c: Credit, side: "cast" | "crew") => {
    const name = c.name?.trim();
    if (!name) return;
    const key = name.toLowerCase();
    const p = byName.get(key) ?? { id: `per_${byName.size + 1}`, name, kind: side, roles: [] };
    if (p.kind !== side) p.kind = "both";
    if (side === "crew" && c.role && !p.roles.includes(c.role)) p.roles.push(c.role);
    byName.set(key, p);
  };
  for (const t of streamingTitlesSeed as { cast?: Credit[]; crew?: Credit[] }[]) {
    t.cast?.forEach((c) => add(c, "cast"));
    t.crew?.forEach((c) => add(c, "crew"));
  }
  return [...byName.values()];
}

const people = createCollection<Person>("streaming-people", seedPeople(), { idPrefix: "per" });

const admin = { realm: "admin" as const };
const path = (id: Id) => `${routes.streamingPeople}/${id}`;
const byName = (a: Person, b: Person) => a.name.localeCompare(b.name);

/** The checks the server makes too: a name, a known kind, short roles, no duplicate name. */
function clean(data: Partial<PersonInput>, exceptId?: Id): Partial<PersonInput> {
  const out: Partial<PersonInput> = {};
  if (data.name !== undefined) {
    const name = data.name.trim().replace(/\s+/g, " ");
    if (!name) throw new ApiError("Enter a name.", 422);
    if (name.length > 80) throw new ApiError("Keep the name under 80 characters.", 422);
    if (people.list().some((p) => p.id !== exceptId && p.name.toLowerCase() === name.toLowerCase())) throw new ApiError(`${name} is already on the list.`, 409);
    out.name = name;
  }
  if (data.kind !== undefined) {
    if (!["cast", "crew", "both"].includes(data.kind)) throw new ApiError("Choose cast, crew or both.", 422);
    out.kind = data.kind;
  }
  if (data.roles !== undefined) {
    const roles = [...new Set(data.roles.map((r) => r.trim()).filter(Boolean))];
    if (roles.length > 6 || roles.some((r) => r.length > 40)) throw new ApiError("Up to 6 roles, each under 40 characters.", 422);
    out.roles = roles;
  }
  return out;
}

// Until the API has the list (streamingPeople off), nobody asks it: the title form then suggests names from other titles.
export const listPeople = ({ signal }: RequestOptions = {}): Promise<Person[]> => {
  if (!useMockApi && !streamingPeople) return Promise.resolve([]);
  return !useMockApi ? http.getArray<Person>(routes.streamingPeople, { ...admin, signal }) : mockApi(() => people.list().sort(byName), 200, signal);
};

export const createPerson = (data: PersonInput) =>
  !useMockApi ? http.post<Person>(routes.streamingPeople, data, admin) : mockApi(() => people.create({ kind: "cast", roles: [], ...clean(data) } as PersonInput));

export const updatePerson = (id: Id, data: Partial<PersonInput>) =>
  !useMockApi ? http.patch<Person>(path(id), data, admin) : mockApi(() => people.update(id, clean(data, id)));

/** Removes them from the list only: titles that credit them keep their credits. */
export const deletePerson = (id: Id) => (!useMockApi ? http.del(path(id), admin) : mockApi(() => people.remove(id)));
