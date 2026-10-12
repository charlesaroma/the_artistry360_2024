/* Studio Overview Queries */
import { queryOptions, useMutation } from "@tanstack/react-query";

import { getOverview } from "../../services/studio/overviewApi";
import { listEnquiries, setEnquiryRead } from "../../services/contact/contactApi";
import type { Id } from "../../services/api/types";
import { adminRoot } from "../keys";

export const overviewQueries = {
  all: () => [...adminRoot, "overview"] as const,
  /** Contact-form messages; under the overview key, so marking one read refreshes both. */
  enquiries: () =>
    queryOptions({
      queryKey: [...adminRoot, "overview", "enquiries"] as const,
      queryFn: ({ signal }) => listEnquiries({ signal }),
      meta: { label: "enquiries" },
    }),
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
