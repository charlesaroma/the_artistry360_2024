/* Classes Service */
import { mockApi } from "@/store/tanstackStore/services/api/mock";
import type { RequestOptions } from "@/store/tanstackStore/services/api/types";
import { classesData } from "@/data/classes";

export function getClasses({ signal }: RequestOptions = {}) {
  return mockApi(() => classesData, 250, signal);
}
