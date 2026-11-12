/* Studio Sidebar Badges */
// How many things wait in each module, for the sidebar. Each count reads the
// same cached list its page uses (`select`), so acting on an item there
// updates the badge at once, with no extra request.
import { useQuery } from "@tanstack/react-query";

import { inboxQueries } from "./inbox";
import { overviewQueries } from "./overview";
import { organizerAdminQueries } from "./organizers";
import { campaignQueries, organiserRequestQueries } from "./voting";
import { bookingQueries } from "./website";

export type BadgeKey = "enquiries" | "bookings" | "requests" | "payments" | "payouts" | "notifications";

export function useNavBadges(): Record<BadgeKey, number> {
  const enquiries = useQuery({ ...overviewQueries.enquiries(), select: (rows) => rows.filter((e) => !e.read).length });
  const bookings = useQuery({ ...bookingQueries.list(), select: (rows) => rows.filter((b) => b.status === "new").length });
  const requests = useQuery({ ...organiserRequestQueries.list(), select: (rows) => rows.filter((r) => r.status === "pending").length });
  const payments = useQuery({ ...campaignQueries.orders(), select: (rows) => rows.filter((o) => o.status === "pending").length });
  const payouts = useQuery({ ...organizerAdminQueries.payouts(), select: (rows) => rows.filter((p) => p.status === "requested").length });
  // The bell's own list, so the sidebar count and the bell always agree.
  const notifications = useQuery({ ...inboxQueries.list(), refetchInterval: 60_000, select: (inbox) => inbox.unread });
  return {
    enquiries: enquiries.data ?? 0,
    bookings: bookings.data ?? 0,
    requests: requests.data ?? 0,
    payments: payments.data ?? 0,
    payouts: payouts.data ?? 0,
    notifications: notifications.data ?? 0,
  };
}
