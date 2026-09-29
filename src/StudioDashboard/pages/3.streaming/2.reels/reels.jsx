/* Streaming Reels */
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Clapperboard, Plus } from "lucide-react";

import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import PageHeader from "@/StudioDashboard/components/PageHeader";
import Panel from "@/StudioDashboard/components/Panel";
import { reelsResource, titleQueries, useCollection } from "@/store/tanstackStore/queries/admin";
import ReelForm from "./sections/ReelForm";
import ReelTile from "./sections/ReelTile";

/**
 * Reels for the stream site: short vertical scenes, each a start and end on
 * one of our titles, shown on stream.theartistry360.com/reels, the home strip
 * and the feed. One can be featured at the top of the Reels page.
 */
export default function StreamingReels() {
  const reels = useCollection(reelsResource);
  const { data: titles = [] } = useQuery(titleQueries.list());
  const [editing, setEditing] = useState(null); // null | "new" | reel
  const [deleting, setDeleting] = useState(null);

  const published = reels.items.filter((r) => r.status === "published");
  const featured = reels.items.find((r) => r.featured);
  const filmName = (id) => titles.find((t) => t.id === id)?.title ?? "a removed title";
  const stats = [
    { label: "Published", value: published.length },
    { label: "Drafts", value: reels.items.length - published.length },
    { label: "Total views", value: published.reduce((sum, r) => sum + (r.views ?? 0), 0).toLocaleString() },
    { label: "Featured", value: featured?.title ?? "None" },
  ];

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader eyebrow="Streaming" title="Reels" description="Short scenes from our titles for the stream site's Reels page and feed. Viewers can jump from a reel into the title at that scene.">
        <Button onClick={() => setEditing("new")}><Plus className="h-4 w-4" aria-hidden="true" /> New reel</Button>
      </PageHeader>

      <div className="-mt-2 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="min-w-0 rounded-2xl border border-border-default bg-surface-card/60 p-5">
            <p className="text-xs font-bold uppercase tracking-widest text-text-muted">{s.label}</p>
            <p className="mt-3 truncate text-2xl font-bold tabular-nums text-text-primary">{s.value}</p>
          </div>
        ))}
      </div>

      <Panel title="Reels">
        {reels.isLoading ? (
          <p className="py-10 text-center text-sm text-text-muted">Loading reels…</p>
        ) : reels.items.length ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {reels.items.map((r) => (
              <ReelTile
                key={r.id}
                reel={r}
                filmName={filmName(r.titleId)}
                onEdit={() => setEditing(r)}
                onDelete={() => setDeleting(r)}
                onToggleFeatured={() => reels.update(r.id, { featured: !r.featured })}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-12 text-center">
            <Clapperboard className="h-10 w-10 text-text-muted" aria-hidden="true" />
            <p className="text-sm text-text-secondary">No reels yet. Pick a strong scene from a title to start.</p>
            <Button onClick={() => setEditing("new")}>New reel</Button>
          </div>
        )}
      </Panel>

      {editing && (
        <ReelForm
          reel={editing === "new" ? null : editing}
          titles={titles}
          onClose={() => setEditing(null)}
          onSave={(data) => (editing === "new" ? reels.create(data) : reels.update(editing.id, data))}
        />
      )}
      <ConfirmDialog
        isOpen={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={async () => { await reels.remove(deleting.id); setDeleting(null); }}
        loading={reels.isRemoving}
        itemName={deleting?.title}
        itemDetail={deleting?.featured ? "It is the featured reel; the Reels page will lead with the most watched instead" : ""}
      />
    </div>
  );
}
