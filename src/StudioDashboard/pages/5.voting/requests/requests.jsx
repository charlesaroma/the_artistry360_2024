/* Voting › Requests */
// "Run a campaign" requests from the public site. Approving one creates the
// organiser's access and a draft campaign they own, and shows the invite link
// to send them: they add their banner and contestants from /organizer.
import { useState } from "react";
import { Link } from "react-router-dom";

import { organiserRequestsResource, useCollection, useOrganizerAdmin } from "@/store/tanstackStore/queries/admin";
import PageHeader from "@/components/dashboard/PageHeader";
import OrganiserRequests from "@/StudioDashboard/pages/5.voting/requests/sections/OrganiserRequests";
import { emptyCampaign } from "@/StudioDashboard/pages/5.voting/shared/campaignFields";
import InvitePanel from "@/StudioDashboard/pages/5.voting/shared/InvitePanel";

export default function VotingRequests() {
  const requests = useCollection(organiserRequestsResource);
  const { approve: approveAsOrganizer } = useOrganizerAdmin();
  const [error, setError] = useState("");
  const [approved, setApproved] = useState(null); // { organizer, token, campaign }
  // The request being worked on. While one runs, every request button is off, so nothing is sent twice.
  const [workingId, setWorkingId] = useState(null);
  const work = async (id, action) => {
    if (workingId) return;
    setWorkingId(id);
    try {
      await action();
    } finally {
      setWorkingId(null);
    }
  };

  // The organiser's timing is a phrase ("In 1–3 months"), so the draft waits
  // for real dates; publishing asks for them.
  const approve = async (request) => {
    setError("");
    try {
      await approveRequest(request);
    } catch (err) {
      setError(`Couldn't set up ${request.orgName}'s campaign: ${err.message}`);
    }
  };

  const approveRequest = async (request) => {
    const { organizer, campaign, inviteToken } = await approveAsOrganizer(request, {
      ...emptyCampaign(),
      title: request.campaignName || `${request.orgName} ${request.campaignType}`,
      description: request.description ?? "",
      startDate: "",
      endDate: "",
      requestId: request.id,
      importedVotes: 0,
      importedRevenueUGX: 0,
      closedAt: null,
    });
    await requests.update(request.id, { status: "approved", campaignId: campaign.id });
    // The invite to send; an organiser who already has a password just sees the new campaign.
    setApproved({ organizer, token: inviteToken, campaign });
  };

  return (
    <div className="mx-auto w-full max-w-7xl">
      <PageHeader title="Requests" description="Organisers ask to run a campaign from the public site. Call them, then approve: they get their own dashboard to set the campaign up." />
      {error && <p role="alert" className="mb-6 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>}
      {/* Declined requests can be reopened back to pending. */}
      <OrganiserRequests
        requests={requests.items}
        workingId={workingId}
        onApprove={(r) => work(r.id, () => approve(r))}
        onDecline={(r) => work(r.id, () => requests.update(r.id, { status: "declined" }).catch(() => {}))}
        onReopen={(r) => work(r.id, () => requests.update(r.id, { status: "pending" }).catch(() => {}))}
      />
      {approved?.token && (
        <InvitePanel invite={approved} onClose={() => setApproved(null)}>
          <p className="rounded-xl border border-success/30 bg-success-muted px-3 py-2 text-sm text-success">Approved. A draft campaign, <strong>{approved.campaign.title}</strong>, is waiting in their dashboard. Prices start at the usual rates; change them in <Link to={`/studio/voting/campaigns?open=${approved.campaign.id}`} className="underline">Campaigns</Link> before they publish if needed.</p>
        </InvitePanel>
      )}
    </div>
  );
}
