/* Streaming › Comments */
// What viewers say on the stream site and in the app, for moderation. A
// comment three members reported is hidden until someone here restores it
// (which clears its reports) or deletes it. Bodies are shown as plain text.
import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { EyeOff, Flag, RotateCcw, Trash2 } from "lucide-react";

import PageHeader from "@/components/dashboard/PageHeader";
import PageLoader from "@/components/ui/PageLoader";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { deleteStudioComment, setCommentHidden, studioCommentQueries } from "@/store/tanstackStore/queries/admin";
import { adminRoot } from "@/store/tanstackStore/queries/keys";
import { formatDateTime } from "@/utils/format";
import { cn } from "@/utils/cn";

const TABS = [
  { id: "reported", label: "Reported" },
  { id: "hidden", label: "Hidden" },
  { id: "all", label: "All" },
];
const EMPTY = { reported: "Nothing reported. Comments members flag show here.", hidden: "No hidden comments.", all: "No comments yet." };

const button = "flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-border-subtle px-3 text-xs font-bold text-text-primary hover:bg-surface-card disabled:opacity-60";

export default function StreamingComments() {
  const [tab, setTab] = useState("reported");
  const [deleting, setDeleting] = useState(null);
  const { data: comments = [], isLoading } = useQuery(studioCommentQueries.list(tab));
  const meta = { invalidates: [[...adminRoot, "comments"]] };
  const hide = useMutation({ mutationFn: ({ id, hidden }) => setCommentHidden(id, hidden), meta: { ...meta, success: "Saved" } });
  const remove = useMutation({ mutationFn: (id) => deleteStudioComment(id), meta: { ...meta, success: "Comment deleted" } });

  return (
    <div className="mx-auto w-full max-w-5xl">
      <PageHeader title="Comments" description="What viewers say about titles on the stream site and in the app. Three reports from different members hide a comment until you look at it." />

      <div role="tablist" aria-label="Show" className="mb-6 flex gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn("min-h-10 cursor-pointer rounded-full px-4 text-sm font-bold", tab === t.id ? "bg-brand text-white" : "bg-surface-card text-text-secondary hover:text-text-primary")}
          >
            {t.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <PageLoader className="min-h-60" />
      ) : comments.length === 0 ? (
        <p className="rounded-2xl border border-border-subtle bg-surface-card p-8 text-center text-sm text-text-muted">{EMPTY[tab]}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {comments.map((c) => (
            <li key={c.id} className={cn("rounded-2xl border bg-surface-card/60 p-4", c.hidden ? "border-warning/30" : "border-white/8")}>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted">
                <span className="font-bold text-text-primary">{c.author.name}</span>
                <span>on {c.titleName}</span>
                <span>{formatDateTime(c.createdAt)}</span>
                {c.reports > 0 && <span className="inline-flex items-center gap-1 text-danger"><Flag className="h-3.5 w-3.5" aria-hidden="true" /> {c.reports} report{c.reports === 1 ? "" : "s"}</span>}
                {c.hidden && <span className="inline-flex items-center gap-1 text-warning"><EyeOff className="h-3.5 w-3.5" aria-hidden="true" /> Hidden{c.hiddenBy === "reports" ? " by reports" : ""}</span>}
                {c.spoiler && <span>Marked as a spoiler</span>}
              </div>
              {/* Plain text only: never rendered as HTML. */}
              <p className="mt-2 whitespace-pre-line break-words text-sm text-text-secondary">{c.body}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {c.hidden ? (
                  <button type="button" className={button} disabled={hide.isPending} onClick={() => hide.mutate({ id: c.id, hidden: false })}>
                    <RotateCcw className="h-4 w-4" aria-hidden="true" /> Restore
                  </button>
                ) : (
                  <button type="button" className={button} disabled={hide.isPending} onClick={() => hide.mutate({ id: c.id, hidden: true })}>
                    <EyeOff className="h-4 w-4" aria-hidden="true" /> Hide
                  </button>
                )}
                <button type="button" className={cn(button, "hover:bg-danger-muted hover:text-danger")} onClick={() => setDeleting(c)}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" /> Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleting)}
        title="Delete this comment?"
        itemName={deleting ? `${deleting.author.name}'s comment` : ""}
        itemDetail={deleting ? `On ${deleting.titleName}. It goes for good, with its likes.` : ""}
        confirmLabel="Delete"
        loading={remove.isPending}
        onConfirm={async () => {
          await remove.mutateAsync(deleting.id);
          setDeleting(null);
        }}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
