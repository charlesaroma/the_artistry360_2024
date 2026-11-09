/* Voting › Organisers */
// Partners who run campaigns from /organizer: their access (invited, active,
// off), revenue share, campaigns and money. Access is created by approving a
// request; this page sends fresh invite links, turns access off and on, and
// sets the share.
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Link2, Power } from "lucide-react";

import DataTable from "@/components/dashboard/DataTable";
import PageHeader from "@/components/dashboard/PageHeader";
import PageLoader from "@/components/ui/PageLoader";
import { useOrganizerAdmin, useOrganizers } from "@/store/tanstackStore/queries/admin";
import { formatUGX } from "@/utils/formatCurrency";
import InvitePanel from "../shared/InvitePanel";
import ShareInput from "./sections/ShareInput";

const ACCESS = {
  active: "border-success/20 bg-success-muted text-success",
  invited: "border-info/30 bg-info/10 text-info",
  disabled: "border-danger/30 bg-danger/10 text-danger",
};
const LABEL = { active: "Active", invited: "Invited", disabled: "Off" };

export default function VotingOrganisers() {
  const { data: rows = [], isLoading } = useOrganizers();
  const admin = useOrganizerAdmin();
  const [invite, setInvite] = useState(null);
  const [error, setError] = useState("");

  const run = async (action) => {
    if (admin.busy) return;
    setError("");
    try {
      return await action();
    } catch (err) {
      setError(err.message);
    }
  };

  const columns = useMemo(
    () => [
      {
        accessorKey: "orgName",
        header: "Organiser",
        cell: ({ row: { original: o } }) => (
          <span className="flex flex-col">
            <span className="text-sm font-semibold text-text-primary">{o.orgName}</span>
            <span className="text-xs text-text-muted">{o.contactName} · {o.email} · {o.phone}</span>
          </span>
        ),
      },
      {
        accessorKey: "status",
        header: "Access",
        cell: ({ row: { original: o } }) => (
          <span className="flex flex-col gap-1">
            <span className={`inline-flex w-fit rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase tracking-widest ${ACCESS[o.status]}`}>{LABEL[o.status]}</span>
            {o.status === "invited" && o.invite && <span className="text-xs text-text-muted">{new Date(o.invite.expiresAt) < new Date() ? "Invite expired" : `Invite until ${new Date(o.invite.expiresAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`}</span>}
          </span>
        ),
      },
      {
        id: "campaigns",
        header: "Campaigns",
        accessorFn: (o) => o.campaigns.length,
        cell: ({ row: { original: o } }) =>
          o.campaigns.length ? (
            <span className="flex flex-col gap-0.5">
              {o.campaigns.map((c) => <Link key={c.id} to={`/studio/voting/campaigns?open=${c.id}`} className="text-sm text-text-secondary hover:text-brand">{c.title}</Link>)}
            </span>
          ) : <span className="text-sm text-text-muted">None</span>,
      },
      { accessorKey: "revenueUGX", header: "Revenue", cell: ({ getValue }) => <span className="whitespace-nowrap font-mono text-sm font-bold tabular-nums text-text-primary">{formatUGX(getValue())}</span> },
      { accessorKey: "sharePercent", header: "Share", cell: ({ row: { original: o } }) => <ShareInput value={o.sharePercent} label={`${o.orgName}'s share`} onSave={(n) => run(() => admin.setShare(o.id, n))} /> },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        cell: ({ row: { original: o } }) => (
          <span className="flex justify-end gap-1">
            <button type="button" onClick={async () => { const r = await run(() => admin.resendInvite(o.id)); if (r) setInvite({ organizer: r.organizer, token: r.inviteToken }); }} disabled={admin.busy} className="flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-bold text-text-secondary hover:bg-white/5 hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-40" title={o.status === "active" ? "Also resets their password" : undefined}>
              <Link2 className="h-4 w-4" aria-hidden="true" /> {o.status === "active" ? "Reset link" : "Invite link"}
            </button>
            <button type="button" onClick={() => run(() => admin.setAccess(o.id, o.status === "disabled"))} disabled={admin.busy} className={`flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-bold hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40 ${o.status === "disabled" ? "text-success" : "text-danger"}`}>
              <Power className="h-4 w-4" aria-hidden="true" /> {o.status === "disabled" ? "Turn on" : "Turn off"}
            </button>
          </span>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps -- admin's functions are recreated each render; the columns only need the latest.
    [admin.busy],
  );

  return (
    <div className="mx-auto w-full max-w-7xl">
      <PageHeader title="Organisers" description="Partners who run their own campaigns from /organizer. Approve a request to add one; turning access off signs them out at once." />
      {error && <p role="alert" className="mb-6 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>}
      {isLoading ? <PageLoader className="min-h-60" /> : <DataTable columns={columns} data={rows} noun="organisers" search={{ placeholder: "Search organisers", text: (o) => [o.orgName, o.contactName, o.email] }} emptyText="No organisers yet. Approve a request in Voting › Requests to add one." />}
      {invite && <InvitePanel invite={invite} onClose={() => setInvite(null)} />}
    </div>
  );
}
