/* Organiser Finances */
import { Download } from "lucide-react";

import DataTable from "@/components/dashboard/DataTable";
import PageHeader from "@/components/dashboard/PageHeader";
import TotalTile from "@/components/dashboard/payments/TotalTile";
import { paidAt } from "@/components/dashboard/payments/paymentFields";
import PageLoader from "@/components/ui/PageLoader";
import { useMyPayments, useMyPayouts, useMyProfile } from "@/store/tanstackStore/queries/organizer";
import { downloadCsv } from "@/utils/csv";
import { formatUGX } from "@/utils/formatCurrency";
import { useOrganizerPage } from "@/OrganizerDashboard/lib/useOrganizerPage";
import { KIND, paymentColumns } from "./sections/paymentColumns";
import PayoutsPanel from "./sections/PayoutsPanel";

/** Finances: payouts first (what's yours), then every payment behind it. */
export default function OrganizerPayments() {
  useOrganizerPage("Finances");
  const payments = useMyPayments();
  const payouts = useMyPayouts();
  const { data: profile } = useMyProfile();
  const rows = payments.data ?? [];
  const done = rows.filter((p) => p.status === "completed");

  const exportCsv = () =>
    downloadCsv(
      `my-campaign-payments-${new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Kampala" })}.csv`,
      ["Date (Kampala)", "Reference", "Campaign", "Contestant", "Type", "Votes", "Paid with", "Amount (UGX)", "Status"],
      rows.map((p) => [paidAt(p.createdAt), p.reference, p.campaignTitle, p.contestantName, KIND[p.kind], p.votes, p.method, p.amountUGX, p.status]),
    );

  if (payments.isLoading || payouts.isLoading) return <PageLoader className="min-h-[60vh]" />;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-10">
      <PageHeader title="Finances" description="What your campaigns have taken, your share, and every payment behind it." />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <TotalTile label="Revenue" value={formatUGX(done.reduce((s, p) => s + p.amountUGX, 0))} tone="text-success" detail={`${done.length} completed payments`} />
        <TotalTile label="Votes bought" value={done.reduce((s, p) => s + (p.kind === "votes" ? p.votes : 0), 0).toLocaleString()} />
        <TotalTile label="Paid to you" value={formatUGX((payouts.data?.campaigns ?? []).reduce((s, c) => s + c.paidUGX, 0))} />
        <TotalTile label="Available" value={formatUGX((payouts.data?.campaigns ?? []).reduce((s, c) => s + c.availableUGX, 0))} tone="text-brand" detail="Ask once voting ends" />
      </div>

      {payouts.data && <PayoutsPanel data={payouts.data} profile={profile} />}

      <section aria-labelledby="payments-title" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="payments-title" className="text-subheading font-bold">Payments</h2>
            <p className="mt-1 text-sm text-text-muted">Every payment for votes and VIP packages in your campaigns. Votes count only once a payment completes.</p>
          </div>
          {rows.length > 0 && <button type="button" onClick={exportCsv} className="btn btn-ghost btn-sm"><Download className="h-4 w-4" aria-hidden="true" /> Export CSV</button>}
        </div>
        <DataTable columns={paymentColumns} data={rows} noun="payments" pageSize={25} emptyText="No payments yet. They appear here as people buy votes." search={{ placeholder: "Search reference or participant", text: (p) => [p.reference, p.contestantName, p.campaignTitle] }} />
      </section>
    </div>
  );
}
