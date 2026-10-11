/* Classes Service */
import { mockApi } from "../api/mock";
import type { RequestOptions } from "../api/types";
import { classesData } from "@/data/classes";

export function getClasses({ signal }: RequestOptions = {}) {
  return mockApi(() => classesData, 250, signal);
}
