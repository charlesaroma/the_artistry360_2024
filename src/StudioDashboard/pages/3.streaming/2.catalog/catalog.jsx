/* Types And Categories */
import { useQuery } from "@tanstack/react-query";

import { listTitles } from "@/store/tanstackStore/services/streaming/titlesApi";
import PageHeader from "@/StudioDashboard/components/PageHeader";
import CatalogPanel from "./sections/CatalogPanel";

export default function StreamingCatalog() {
  const { data: titles = [] } = useQuery({ queryKey: ["studio", "streaming-titles"], queryFn: listTitles });
  return (
    <div className="mx-auto w-full max-w-7xl">
      <PageHeader eyebrow="Streaming" title="Types & Categories" description="How the catalogue is organised on the streaming site: what each title is, and what it is about." />
      <CatalogPanel titles={titles} />
    </div>
  );
}
