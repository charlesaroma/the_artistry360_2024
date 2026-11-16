/* Class Year Photos Service */
// One photo per class: the Studio edits the list, /classes shows the Visible
// ones. Live: `content/class-years` (server/src/services/content/classYears.mjs).
import { mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { Id, RequestOptions } from "../api/types";
import { createCollection, type NewRow } from "../store/collectionStore";
import type { ClassYear } from "../types";
import { classYearsSeed } from "@/data/classYears";

const years = createCollection<ClassYear>("class-years", classYearsSeed as ClassYear[], { idPrefix: "cy" });

const byYear = (a: ClassYear, b: ClassYear) => a.year.localeCompare(b.year, undefined, { numeric: true });

type PublicClassYear = Pick<ClassYear, "id" | "year" | "linkText" | "image">;

/** What /classes shows: visible classes, oldest first, with only the public fields. */
export const publicClassYears = ({ signal }: RequestOptions = {}): Promise<PublicClassYear[]> => {
  if (!useMockApi) return http.getArray<PublicClassYear>(routes.classYears, { signal });
  return Promise.resolve(
    years
      .list()
      .filter((c) => c.status === "Visible")
      .sort(byYear)
      .map(({ id, year, linkText, image }) => ({ id, year, linkText, image })),
  );
};

/* Studio (realm: admin): newest first */
const admin = { realm: "admin" as const };
const path = (id: Id) => `${routes.classYears}/${id}`;

export const listClassYears = ({ signal }: RequestOptions = {}) =>
  !useMockApi ? http.getArray<ClassYear>(routes.classYearsStudio, { ...admin, signal }) : mockApi(() => years.list().sort(byYear).reverse(), 250, signal);
export const createClassYear = (data: NewRow<ClassYear>) =>
  !useMockApi ? http.post<ClassYear>(routes.classYears, data, admin) : mockApi(() => years.create(data));
export const updateClassYear = (id: Id, data: Partial<ClassYear>) =>
  !useMockApi ? http.patch<ClassYear>(path(id), data, admin) : mockApi(() => years.update(id, data));
export const deleteClassYear = (id: Id) => (!useMockApi ? http.del(path(id), admin) : mockApi(() => years.remove(id)));
