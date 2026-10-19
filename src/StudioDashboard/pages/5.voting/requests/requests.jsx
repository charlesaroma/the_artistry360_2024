/* Voting › Requests */
// "Run a campaign" requests from the public site. Approving one sets its
// campaign up as a draft and opens it, ready for contestants.
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { campaignsResource, organiserRequestsResource, useCollection } from "@/store/tanstackStore/queries/admin";
import PageHeader from "@/StudioDashboard/components/PageHeader";
import OrganiserRequests from "@/StudioDashboard/pages/5.voting/requests/sections/OrganiserRequests";
import { emptyCampaign } from "@/StudioDashboard/pages/5.voting/shared/campaignFields";

export default function VotingRequests() {
  const requests = useCollection(organiserRequestsResource);
  const campaigns = useCollection(campaignsResource);
  const navigate = useNavigate();
  const [error, setError] = useState("");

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
    const created = await campaigns.create({
      ...emptyCampaign(),
      title: request.campaignName || `${request.orgName} ${request.campaignType}`,
      description: request.description ?? "",
      organizer: request.orgName,
      organizerBadge: "verified",
      startDate: "",
      endDate: "",
      requestId: request.id,
    });
    await requests.update(request.id, { status: "approved", campaignId: created.id });
    // Straight into the new draft's editor to add dates and contestants.
    navigate(`/studio/voting/campaigns?open=${created.id}&edit=1`);
  };

  return (
    <div className="mx-auto w-full max-w-7xl">
      <PageHeader title="Requests" description="Organisers ask to run a campaign from the public site. Call them, then approve to set the campaign up as a draft." />
      {error && <p role="alert" className="mb-6 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>}
      {/* Declined requests can be reopened back to pending. */}
      <OrganiserRequests
        requests={requests.items}
        onApprove={approve}
        onDecline={(r) => requests.update(r.id, { status: "declined" })}
        onReopen={(r) => requests.update(r.id, { status: "pending" })}
      />
    </div>
  );
}
