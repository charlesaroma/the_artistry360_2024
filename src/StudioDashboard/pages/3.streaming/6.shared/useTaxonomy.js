/* Streaming Taxonomy Hooks */
// Same query keys as the Types & Categories tab's useCollection, so an edit
// there refreshes every form, filter and table that lists them.
import { useQuery } from "@tanstack/react-query";

import { listCategories } from "@/store/tanstackStore/services/streaming/categoriesApi";
import { listTypes } from "@/store/tanstackStore/services/streaming/typesApi";

export const useTitleTypes = () => useQuery({ queryKey: ["studio", "streaming-types"], queryFn: listTypes });
export const useCategories = () => useQuery({ queryKey: ["studio", "streaming-categories"], queryFn: listCategories });

/** id -> display name, falling back to the raw id for a deleted entry. */
export const nameOf = (items = [], id) => items.find((i) => i.id === id)?.name ?? id;
