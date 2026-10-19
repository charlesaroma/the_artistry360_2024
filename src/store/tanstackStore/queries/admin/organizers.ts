/* Studio Organiser Queries */
// Partners and their payouts, from the admin side. Each write refreshes the
// Studio's campaign views too (a new draft, a changed owner).
import { queryOptions, useMutation, useQuery } from "@tanstack/react-query";

import * as organizers from "../../services/organizer/studioOrganizersApi";
import type { Id } from "../../services/api/types";
import { adminRoot } from "../keys";
import { campaignQueries, organiserRequestQueries } from "./voting";

export const organizerAdminQueries = {
  all: () => [...adminRoot, "organizers"] as const,
  list: () => queryOptions({ queryKey: [...organizerAdminQueries.all(), "list"] as const, queryFn: ({ signal }) => organizers.listOrganizers({ signal }), meta: { label: "organisers" } }),
  payouts: () => queryOptions({ queryKey: [...organizerAdminQueries.all(), "payouts"] as const, queryFn: ({ signal }) => organizers.listPayoutRequests({ signal }), meta: { label: "payout requests" } }),
};

const invalidates = [organizerAdminQueries.all(), campaignQueries.all(), organiserRequestQueries.all()];

export const useOrganizers = () => useQuery(organizerAdminQueries.list());
export const usePayoutRequests = () => useQuery(organizerAdminQueries.payouts());

export function useOrganizerAdmin() {
  const meta = { invalidates, handlesErrors: true };
  const approve = useMutation({ mutationFn: ({ request, draft }: { request: Parameters<typeof organizers.approveAsOrganizer>[0]; draft: Parameters<typeof organizers.approveAsOrganizer>[1] }) => organizers.approveAsOrganizer(request, draft), meta: { ...meta, success: "Approved: draft campaign and organiser access created" } });
  const invite = useMutation({ mutationFn: organizers.resendInvite, meta: { ...meta, success: "New invite link ready" } });
  const access = useMutation({ mutationFn: ({ id, enabled }: { id: Id; enabled: boolean }) => organizers.setOrganizerAccess(id, enabled), meta: { ...meta, success: (_: unknown, v: unknown) => ((v as { enabled: boolean }).enabled ? "Access turned on" : "Access turned off") } });
  const share = useMutation({ mutationFn: ({ id, sharePercent }: { id: Id; sharePercent: number }) => organizers.setOrganizerShare(id, sharePercent), meta: { ...meta, success: "Revenue share saved" } });
  const paid = useMutation({ mutationFn: ({ id, reference }: { id: Id; reference: string }) => organizers.markPayoutPaid(id, reference), meta: { ...meta, success: "Payout marked paid" } });
  return {
    approve: (request: Parameters<typeof organizers.approveAsOrganizer>[0], draft: Parameters<typeof organizers.approveAsOrganizer>[1]) => approve.mutateAsync({ request, draft }),
    resendInvite: invite.mutateAsync,
    setAccess: (id: Id, enabled: boolean) => access.mutateAsync({ id, enabled }),
    setShare: (id: Id, sharePercent: number) => share.mutateAsync({ id, sharePercent }),
    markPaid: (id: Id, reference: string) => paid.mutateAsync({ id, reference }),
    busy: approve.isPending || invite.isPending || access.isPending || share.isPending || paid.isPending,
  };
}
