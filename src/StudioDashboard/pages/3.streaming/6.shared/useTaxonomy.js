/* Streaming Taxonomy Hooks */
// The same query options as the Types & Categories tab's useCollection, so
// an edit there refreshes every form, filter and table that lists them.
import { useQuery } from "@tanstack/react-query";

import { advisoryQueries, categoryQueries, typeQueries } from "@/store/tanstackStore/queries/admin";

export const useTitleTypes = () => useQuery(typeQueries.list());
export const useCategories = () => useQuery(categoryQueries.list());
export const useAdvisories = () => useQuery(advisoryQueries.list());

/** id -> display name, falling back to the raw id for a deleted entry. */
export const nameOf = (items = [], id) => items.find((i) => i.id === id)?.name ?? id;
