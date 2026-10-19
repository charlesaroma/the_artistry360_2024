/* Stream Site */
import { useQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";

import PageLoader from "@/components/ui/PageLoader";
import PageHeader from "@/StudioDashboard/components/PageHeader";
import { streamSiteResource, titleQueries, useDocument } from "@/store/tanstackStore/queries/admin";
import { useCategories, useTitleTypes } from "@/StudioDashboard/pages/3.streaming/shared/useTaxonomy";
import AnnouncementSection from "./sections/AnnouncementSection";
import CommunitySection from "./sections/CommunitySection";
import HeroSection from "./sections/HeroSection";
import RowsSection from "./sections/RowsSection";

/** What stream.theartistry360.com shows: community links, hero, home rows, announcement. */
export default function StreamingSite() {
  const doc = useDocument(streamSiteResource);
  const { data: titles = [] } = useQuery(titleQueries.list());
  const { data: types = [] } = useTitleTypes();
  const { data: categories = [] } = useCategories();

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader title="Stream Site" description="What members see on stream.theartistry360.com. Each section saves on its own.">
        <a href="https://stream.theartistry360.com" target="_blank" rel="noreferrer" className="btn btn-ghost">
          Open site <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </a>
      </PageHeader>
      {doc.isLoading || !doc.data ? (
        <PageLoader className="min-h-60" />
      ) : (
        <>
          {/* One document, four forms: each saves only its own part. */}
          <CommunitySection value={doc.data.community} onSave={doc.save} />
          <HeroSection value={doc.data.hero} titles={titles} onSave={doc.save} />
          <RowsSection value={doc.data.rows} types={types} categories={categories} onSave={doc.save} />
          <AnnouncementSection value={doc.data.announcement} onSave={doc.save} />
        </>
      )}
    </div>
  );
}
