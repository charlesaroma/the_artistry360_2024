/* Total Tile */
export default function TotalTile({ label, value, detail, tone = "text-text-primary" }) {
  return (
    <div className="rounded-2xl border border-border-subtle bg-surface-card p-5">
      <p className="mb-1 text-xs font-bold uppercase tracking-widest text-text-muted">{label}</p>
      <p className={`font-mono text-2xl font-bold tabular-nums ${tone}`}>{value}</p>
      {detail && <p className="mt-1 text-xs text-text-muted">{detail}</p>}
    </div>
  );
}
