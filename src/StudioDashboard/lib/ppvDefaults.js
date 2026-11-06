/* Pay-per-view defaults */
// The price stages a new pay-per-view title starts with. Kept in this browser
// for now (like the other mock settings); the live API stores them once
// Josh adds it (docs/12). A title can override every value.
import { useSyncExternalStore } from "react";

import { PPV_DEFAULTS } from "@/utils/streaming";

const KEY = "a360-ppv-defaults";
const listeners = new Set();
let cache;

export function getPpvDefaults() {
  if (cache) return cache;
  try {
    cache = { ...PPV_DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
  } catch {
    cache = { ...PPV_DEFAULTS };
  }
  return cache;
}

export function setPpvDefaults(values) {
  cache = { ...PPV_DEFAULTS, ...values };
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    // Private mode: the values stay for this session.
  }
  listeners.forEach((l) => l());
}

const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const usePpvDefaults = () => useSyncExternalStore(subscribe, getPpvDefaults);
