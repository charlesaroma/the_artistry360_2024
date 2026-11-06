/* Classes Service */
import { mockApi } from "../api/mock";
import type { RequestOptions } from "../api/types";
import { classesData } from "@/data/classes";
import { publicClassYears } from "./classYearsApi";

/** The Classes page: its text is bundled; the class photos come from the Studio (live: the API). */
export async function getClasses({ signal }: RequestOptions = {}) {
  const classYears = await publicClassYears({ signal });
  return mockApi(() => ({ ...classesData, classYears }), 250, signal);
}
