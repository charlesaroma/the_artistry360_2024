/* Classes Service */
import { mockApi } from "@/store/tanstackStore/services/api/mock";
import { classesData } from "@/data/classes";

export function getClasses() {
  return mockApi(() => classesData);
}
