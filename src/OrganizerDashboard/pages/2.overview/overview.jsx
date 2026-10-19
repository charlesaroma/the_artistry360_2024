/* Organiser Overview */
import { MessageCircle } from "lucide-react";

import PageHeader from "@/components/dashboard/PageHeader";
import PageLoader from "@/components/ui/PageLoader";
import { useAuth } from "@/store/context/AuthContext";
import { useMyCampaigns } from "@/store/tanstackStore/queries/organizer";
import { useOrganizerPage } from "@/OrganizerDashboard/lib/useOrganizerPage";
import CampaignTile from "./sections/CampaignTile";

const TEAM_WHATSAPP = "https://wa.me/256702404098?text=" + encodeURIComponent("Hello, I'd like to set up a new voting campaign.");

/** Every campaign this organiser runs, newest first. */
export default function OrganizerOverview() {
  useOrganizerPage("Campaigns");
  const { organizer } = useAuth();
  const { data: campaigns = [], isLoading } = useMyCampaigns();

  return (
    <div className="mx-auto w-full max-w-6xl">
      <PageHeader title={`Hello, ${organizer?.contactName?.split(" ")[0] || organizer?.orgName}`} description="Your voting campaigns. Set them up, add your contestants, share them and follow the votes.">
        <a href={TEAM_WHATSAPP} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm"><MessageCircle className="h-4 w-4" aria-hidden="true" /> New campaign</a>
      </PageHeader>
      {isLoading ? (
        <PageLoader className="min-h-60" />
      ) : campaigns.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-white/15 p-10 text-center">
          <p className="text-subheading font-bold">No campaigns yet</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-text-secondary">The Artistry360 team sets up your first campaign when your request is approved. It will appear here, ready for your banner and contestants.</p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">{campaigns.map((c) => <CampaignTile key={c.id} campaign={c} />)}</div>
      )}
    </div>
  );
}
