/* Classes Service */
import { mockApi } from "../api/mock";
import type { RequestOptions } from "../api/types";
import { classesData } from "@/data/classes";
import { publicClassYears } from "./classYearsApi";

export function getClasses({ signal }: RequestOptions = {}) {
  return mockApi(() => ({ ...classesData, classYears: publicClassYears() }), 250, signal);
}
