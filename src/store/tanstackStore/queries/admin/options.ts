/* Studio Option Lists */
import { queryOptions, useMutation, useQuery } from "@tanstack/react-query";

import { addOption, getOptionLists } from "../../services/studio/optionsApi";
import type { OptionListKey, OptionLists } from "../../services/types";
import { adminRoot } from "../keys";
import { contentQueries } from "../site/content";

export const optionQueries = {
  all: () => [...adminRoot, "option-lists"] as const,
  // Change only when someone adds one, and every add refreshes them.
  lists: () => queryOptions({ queryKey: optionQueries.all(), queryFn: ({ signal }) => getOptionLists({ signal }), staleTime: Infinity, meta: { label: "option lists" } }),
};

const ADDED: Record<OptionListKey, string> = {
  languages: "Language added",
  bases: "Location added",
  disciplines: "Discipline added",
  newsCategories: "Category added",
  galleryCategories: "Category added",
  votingCategories: "Category added",
};

const EMPTY: OptionLists = { languages: [], bases: [], disciplineGroups: [], newsCategories: [], galleryCategories: [], votingCategories: [] };

/** Every editable list (empty arrays while loading). */
export function useOptionLists(): OptionLists {
  return useQuery(optionQueries.lists()).data ?? EMPTY;
}

/** "+ Add" for one list: resolves to the value to select. */
export function useAddOption(list: OptionListKey) {
  const m = useMutation({
    mutationFn: (value: string) => addOption(list, value),
    // A new gallery category shows as a filter on /gallery once it has photos.
    meta: { invalidates: list === "galleryCategories" ? [optionQueries.all(), contentQueries.gallery().queryKey] : [optionQueries.all()], handlesErrors: true, success: ADDED[list] },
  });
  return m.mutateAsync;
}
