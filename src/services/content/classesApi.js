/* Classes Service */
import { mockApi } from "@/api/mock";
import { classesData } from "@/data/classes";

export function getClasses() {
  return mockApi(() => classesData);
}
