/* Contestant Card */
import { ArrowDown, ArrowUp, ImageOff, Pencil, Trash2 } from "lucide-react";

const iconBtn = "grid h-10 w-10 place-items-center rounded-xl text-text-muted transition-colors hover:bg-white/8 hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-30";

/** One contestant as voters will see them, with edit, move and remove. */
export default function ContestantCard({ contestant: p, first, last, busy, onEdit, onMove, onRemove }) {
  return (
    <li className="flex flex-col overflow-hidden rounded-2xl border border-white/8 bg-surface-card/60">
      <button type="button" onClick={onEdit} className="relative block aspect-[4/5] bg-surface-elevated" aria-label={`Edit ${p.fullName}`}>
        {p.photo ? (
          <img src={p.photo} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full flex-col items-center justify-center gap-2 border-2 border-dashed border-warning/40 text-warning">
            <ImageOff className="h-7 w-7" aria-hidden="true" />
            <span className="text-xs font-bold">Add a photo</span>
          </span>
        )}
        <span className="absolute left-2 top-2 rounded-lg bg-black/75 px-2 py-0.5 font-mono text-xs font-bold text-white">#{p.number}</span>
      </button>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <p className="truncate text-sm font-bold text-text-primary">{p.fullName}</p>
        <p className="text-xs tabular-nums text-text-muted">{p.votes.toLocaleString()} votes</p>
        {p.bio && <p className="line-clamp-2 text-xs text-text-secondary">{p.bio}</p>}
      </div>
      <div className="flex items-center justify-between border-t border-white/8 px-1.5 py-1">
        <span className="flex">
          <button type="button" onClick={() => onMove(-1)} disabled={first || busy} aria-label={`Move ${p.fullName} up`} className={iconBtn}><ArrowUp className="h-4 w-4" aria-hidden="true" /></button>
          <button type="button" onClick={() => onMove(1)} disabled={last || busy} aria-label={`Move ${p.fullName} down`} className={iconBtn}><ArrowDown className="h-4 w-4" aria-hidden="true" /></button>
        </span>
        <span className="flex">
          <button type="button" onClick={onEdit} aria-label={`Edit ${p.fullName}`} className={iconBtn}><Pencil className="h-4 w-4" aria-hidden="true" /></button>
          <button
            type="button"
            onClick={onRemove}
            disabled={p.votes > 0 || busy}
            aria-label={`Remove ${p.fullName}`}
            title={p.votes > 0 ? "Participants with votes stay, so the result adds up" : undefined}
            className={`${iconBtn} hover:text-danger`}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </span>
      </div>
    </li>
  );
}
