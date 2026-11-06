/* Class Year Photos Service */
// One photo per class: the Studio edits the list, /classes shows the Visible
// ones. Runs on mocks until the API has `content/class-years` (docs/12).
import { mockApi } from "../api/mock";
import type { Id, RequestOptions } from "../api/types";
import { createCollection, type NewRow } from "../store/collectionStore";
import type { ClassYear } from "../types";
import { classYearsSeed } from "@/data/classYears";

const years = createCollection<ClassYear>("class-years", classYearsSeed as ClassYear[], { idPrefix: "cy" });

const byYear = (a: ClassYear, b: ClassYear) => a.year.localeCompare(b.year, undefined, { numeric: true });

/** What /classes shows: visible classes, oldest first, with only the public fields. */
export const publicClassYears = () =>
  years
    .list()
    .filter((c) => c.status === "Visible")
    .sort(byYear)
    .map(({ id, year, linkText, image }) => ({ id, year, linkText, image }));

/* Studio */
export const listClassYears = ({ signal }: RequestOptions = {}) => mockApi(() => years.list().sort(byYear).reverse(), 250, signal);
export const createClassYear = (data: NewRow<ClassYear>) => mockApi(() => years.create(data));
export const updateClassYear = (id: Id, data: Partial<ClassYear>) => mockApi(() => years.update(id, data));
export const deleteClassYear = (id: Id) => mockApi(() => years.remove(id));
