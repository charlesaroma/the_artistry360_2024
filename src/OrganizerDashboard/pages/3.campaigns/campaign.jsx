/* Organiser Campaign */
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import PageLoader from "@/components/ui/PageLoader";
import { useMyCampaign } from "@/store/tanstackStore/queries/organizer";
import CampaignStatusChip from "@/OrganizerDashboard/components/CampaignStatusChip";
import { useOrganizerPage } from "@/OrganizerDashboard/lib/useOrganizerPage";
import { cn } from "@/utils/cn";
import ContestantsTab from "./sections/ContestantsTab";
import PromoteTab from "./sections/PromoteTab";
import PublishBar from "./sections/PublishBar";
import ResultsTab from "./sections/ResultsTab";
import SetupTab from "./sections/SetupTab";

const TABS = [
  { id: "setup", label: "Setup", Panel: SetupTab },
  { id: "contestants", label: "Participants", Panel: ContestantsTab },
  { id: "results", label: "Results", Panel: ResultsTab },
  { id: "promote", label: "Promote", Panel: PromoteTab },
];

/**
 * One campaign: /organizer/campaigns/:id/:tab. The tab is in the address so
 * a link (from the checklist, or shared with a colleague) opens it there.
 */
export default function OrganizerCampaign() {
  const { id, tab: tabId } = useParams();
  const { data: campaign, isLoading, error } = useMyCampaign(id);
  const tab = TABS.find((t) => t.id === tabId) ?? TABS[0];
  useOrganizerPage(campaign ? `${tab.label} · ${campaign.title}` : "Campaign");

  if (isLoading) return <PageLoader className="min-h-[60vh]" />;
  // Not theirs or gone: back to their own list.
  if (error || !campaign) return <Navigate to="/organizer" replace />;

  return (
    <div className="mx-auto w-full max-w-5xl">
      <Link to="/organizer" className="-ml-1 mb-4 inline-flex min-h-11 items-center gap-2 px-1 text-xs font-bold uppercase tracking-widest text-text-muted hover:text-brand">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All campaigns
      </Link>
      <header className="mb-6 flex flex-col gap-2">
        <CampaignStatusChip campaign={campaign} />
        <h1 className="text-2xl font-bold text-text-primary md:text-3xl">{campaign.title}</h1>
      </header>

      <PublishBar campaign={campaign} />

      <nav aria-label="Campaign sections" className="no-scrollbar -mx-4 mb-8 flex gap-2 overflow-x-auto border-b border-white/8 px-4 sm:mx-0 sm:px-0">
        {TABS.map((t) => (
          <Link
            key={t.id}
            to={`/organizer/campaigns/${campaign.id}/${t.id}`}
            aria-current={t.id === tab.id ? "page" : undefined}
            className={cn("-mb-px flex min-h-12 shrink-0 items-center border-b-2 px-3 text-sm font-bold transition-colors", t.id === tab.id ? "border-brand text-brand" : "border-transparent text-text-muted hover:text-text-primary")}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      <tab.Panel campaign={campaign} />
    </div>
  );
}
