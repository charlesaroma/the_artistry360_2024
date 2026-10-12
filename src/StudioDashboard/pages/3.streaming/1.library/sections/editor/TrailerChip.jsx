/* Trailer Chip */
// The trailer's state in the editor's summary bar, read live (the editor
// itself holds a snapshot), so an upload in progress shows here too. A click
// opens the Media tab, where the trailer is managed.
import { useQuery } from "@tanstack/react-query";
import { Film } from "lucide-react";

import { titleQueries } from "@/store/tanstackStore/queries/admin";
import { cn } from "@/utils/cn";

const LABEL = { none: "No trailer", uploading: "Trailer uploading", processing: "Trailer processing", ready: "Trailer ready", failed: "Trailer failed" };

export default function TrailerChip({ titleId, onOpen }) {
  const { data: titles = [] } = useQuery(titleQueries.list());
  const status = titles.find((t) => t.id === titleId)?.trailer?.status ?? "none";
  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn(
        "ml-auto flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-bold",
        status === "ready" ? "border-success/20 text-success" : status === "failed" ? "border-danger/30 text-danger" : status === "none" ? "border-white/10 text-text-muted hover:text-text-primary" : "border-info/30 text-info",
      )}
    >
      <Film className="h-3.5 w-3.5" aria-hidden="true" /> {LABEL[status]}
    </button>
  );
}
