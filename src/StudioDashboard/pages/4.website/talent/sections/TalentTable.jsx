/* Talent Table */
import { ExternalLink, Pencil, Trash2 } from "lucide-react";

import TablePager, { TableSummary } from "@/StudioDashboard/components/TablePager";
import { usePaging } from "@/StudioDashboard/lib/usePaging";
import { cn } from "@/utils/cn";
import { availabilityOf, rolesLine, talentSlug } from "@/utils/talent";

/**
 * The roster. The switch shows or hides a talent on the website at once;
 * the row's name opens the editor. Private surnames are shown to staff only.
 */
export default function TalentTable({ rows, resetKey, onEdit, onDelete, onTogglePublished, busyId }) {
  const paging = usePaging(rows.length, { resetKey });
  if (!rows.length) {
    return <p className="rounded-2xl border border-dashed border-border-default p-10 text-center text-sm text-text-muted">No talent matches these filters.</p>;
  }
  return (
    <div className="overflow-hidden rounded-2xl border border-border-default bg-surface-card/60">
      <TableSummary paging={paging} noun="talents" />
      <div className="overflow-x-auto">
        <table className="w-full min-w-200 text-left">
          <thead>
            <tr className="border-b border-border-default text-xs font-bold uppercase tracking-widest text-text-muted">
              <th className="px-4 py-3">Talent</th>
              <th className="px-3 py-3">Discipline</th>
              <th className="px-3 py-3">Based in</th>
              <th className="px-3 py-3">Availability</th>
              <th className="px-3 py-3">On website</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paging.slice(rows).map((t) => {
              const a = availabilityOf(t.availability);
              return (
                <tr key={t.id} className="border-t border-border-default transition-colors hover:bg-white/3">
                  <td className="px-4 py-3">
                    {/* The whole name cell opens the editor. The surname is dimmed: staff only. */}
                    <button type="button" onClick={() => onEdit(t)} className="flex items-center gap-3 text-left">
                      {t.profileImg ? <img src={t.profileImg} alt="" className="h-11 w-11 rounded-xl object-cover" /> : <span className="h-11 w-11 rounded-xl bg-white/5" />}
                      <span>
                        <span className="block text-sm font-bold text-text-primary">{t.firstName} <span className="font-normal text-text-muted">{t.lastName}</span></span>
                        <span className="block font-mono text-xs text-brand">{t.talentId}</span>
                      </span>
                    </button>
                  </td>
                  <td className="px-3 py-3">
                    <p className="text-sm text-text-primary">{rolesLine(t)}</p>
                    <p className="text-xs text-text-muted">{t.experience}</p>
                  </td>
                  <td className="px-3 py-3 text-sm text-text-secondary">{t.base}</td>
                  <td className="px-3 py-3">
                    <span className={cn("inline-flex rounded-full border px-2.5 py-1 text-xs font-bold uppercase tracking-widest", a.chip)}>{a.label}</span>
                  </td>
                  <td className="px-3 py-3">
                    {/* Website Switch: saves at once, locked while that row is saving. */}
                    <button
                      type="button"
                      role="switch"
                      aria-checked={t.published}
                      aria-label={`Show ${t.talentId} on the website`}
                      disabled={busyId === t.id}
                      onClick={() => onTogglePublished(t)}
                      className={cn("relative h-6 w-11 rounded-full transition-colors", t.published ? "bg-brand" : "bg-white/15")}
                    >
                      <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all", t.published ? "left-5.5" : "left-0.5")} />
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button type="button" onClick={() => onEdit(t)} aria-label={`Edit ${t.talentId}`} title="Edit" className="grid h-10 w-10 place-items-center rounded-lg text-text-muted hover:bg-white/8 hover:text-text-primary">
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </button>
                      {/* Only talent on the website have a public page to open. */}
                      {t.published && (
                        <a href={`/profile/${talentSlug(t.talentId)}`} target="_blank" rel="noopener noreferrer" aria-label={`Open ${t.talentId}'s public page`} title="Open public page" className="grid h-10 w-10 place-items-center rounded-lg text-text-muted hover:bg-brand/10 hover:text-brand">
                          <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        </a>
                      )}
                      <button type="button" onClick={() => onDelete(t)} aria-label={`Delete ${t.talentId}`} title="Delete" className="grid h-10 w-10 place-items-center rounded-lg text-text-muted hover:bg-danger-muted hover:text-danger">
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <TablePager paging={paging} />
    </div>
  );
}
