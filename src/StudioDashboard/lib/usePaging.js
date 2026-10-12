/* Paging */
// One paging model for every Studio table. The page size a staff member
// picks is remembered in this browser for all tables (a convenience only;
// it falls back to the table's default when storage is unavailable).
import { useState } from "react";

export const PAGE_SIZES = [10, 25, 50, 100];
const KEY = "a360:studio:rows-per-page";

function readSize(fallback) {
  try {
    const n = Number(localStorage.getItem(KEY));
    return PAGE_SIZES.includes(n) ? n : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Paging over `total` rows. A change of `resetKey` (a tab, a filter, a
 * search) goes back to the first page; a list that shrinks under the
 * current page shows its last page instead of an empty one.
 */
export function usePaging(total, { resetKey = "", pageSize = 10 } = {}) {
  const [size, setSizeState] = useState(() => readSize(pageSize));
  const [page, setPage] = useState(0);
  const [lastKey, setLastKey] = useState(resetKey);
  if (resetKey !== lastKey) {
    setLastKey(resetKey);
    setPage(0);
  }
  const pages = Math.max(1, Math.ceil(total / size));
  const current = Math.min(page, pages - 1);
  const setSize = (n) => {
    setSizeState(n);
    setPage(0);
    try {
      localStorage.setItem(KEY, String(n));
    } catch {
      // Private mode or blocked storage: the choice lasts until reload.
    }
  };
  return {
    page: current,
    pages,
    size,
    total,
    start: current * size,
    end: Math.min(total, (current + 1) * size),
    setPage,
    setSize,
    slice: (rows) => rows.slice(current * size, (current + 1) * size),
  };
}
