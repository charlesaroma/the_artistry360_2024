/* Studio Overview Queries */
import { queryOptions, useMutation } from "@tanstack/react-query";

import { getOverview } from "../../services/studio/overviewApi";
import { setEnquiryRead } from "../../services/contact/contactApi";
import type { Id } from "../../services/api/types";
import { adminRoot } from "../keys";

export const overviewQueries = {
  all: () => [...adminRoot, "overview"] as const,
  // Always fresh on arrival: it summarises everything else.
  summary: () =>
    queryOptions({
      queryKey: overviewQueries.all(),
      queryFn: ({ signal }) => getOverview({ signal }),
      staleTime: 0,
      meta: { label: "the overview" },
    }),
};

/** Mark a contact-form enquiry read (or unread); the overview's counts refresh. */
export function useEnquiryRead() {
  const m = useMutation({
    mutationFn: ({ id, read }: { id: Id; read: boolean }) => setEnquiryRead(id, read),
    meta: { invalidates: [overviewQueries.all()], handlesErrors: true },
  });
  return (id: Id, read = true) => m.mutate({ id, read });
}
