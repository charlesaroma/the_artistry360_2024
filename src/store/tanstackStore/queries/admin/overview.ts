/* Studio Overview Queries */
import { queryOptions, useMutation } from "@tanstack/react-query";

import { getOverview } from "../../services/studio/overviewApi";
import { listEnquiries, replyToEnquiry, setEnquiryRead } from "../../services/contact/contactApi";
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

/** Email a reply to an enquiry. Errors show in the reply form; the overview refreshes on success. */
export const useEnquiryReply = () =>
  useMutation({
    mutationFn: ({ id, message, byName }: { id: Id; message: string; byName?: string }) => replyToEnquiry(id, message, byName),
    meta: { invalidates: [overviewQueries.all()], handlesErrors: true, success: (e) => `Reply sent to ${(e as { email: string }).email}.` },
  });
