/* Revenue Chart */
import { useState } from "react";

import Panel from "@/StudioDashboard/components/Panel";
import { formatUGX, formatUGXCompact } from "@/utils/formatCurrency";

// Series order is fixed (dataviz rule: colour follows the entity, never rank).
const SERIES = [
  { key: "subscriptions", label: "Subscriptions", color: "var(--color-viz-1)" },
  { key: "payPerView", label: "Pay-per-view", color: "var(--color-viz-2)" },
  { key: "votes", label: "Votes", color: "var(--color-viz-3)" },
  { key: "tickets", label: "Tickets", color: "var(--color-viz-5)" },
];

const W = 640;
const H = 240;
const PAD = { top: 12, right: 8, bottom: 28, left: 56 };
const GAP = 2; // surface gap between stacked segments

const monthLabel = (ym) => new Intl.DateTimeFormat("en-UG", { month: "short" }).format(new Date(`${ym}-01T00:00:00`));
const total = (m) => SERIES.reduce((s, x) => s + (m[x.key] ?? 0), 0);

// No money yet still draws an axis, up to UGX 100K.
function niceMax(v) {
  if (v <= 0) return 100000;
  const step = 10 ** Math.floor(Math.log10(v));
  return Math.ceil(v / step) * step;
}

/** Revenue by source, last six months: stacked bars, one axis, hover and table. */
export default function RevenueChart({ months }) {
  const [hover, setHover] = useState(null);
  const max = niceMax(Math.max(...months.map(total)));
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const slot = plotW / months.length;
  const barW = Math.min(36, slot * 0.5);
  const y = (v) => PAD.top + plotH - (v / max) * plotH;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const empty = months.every((m) => total(m) === 0);

  return (
    <Panel title="Revenue by source" className="h-full">
      {/* Legend */}
      <ul className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-text-secondary">
        {SERIES.map((s) => (
          <li key={s.key} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: s.color }} aria-hidden="true" />
            {s.label}
          </li>
        ))}
      </ul>

      <div className="relative">
        {empty && <p className="pointer-events-none absolute inset-x-0 top-1/3 text-center text-sm text-text-muted">No payments in the last six months.</p>}
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Stacked bar chart of monthly revenue by source for the last six months. The table below has the figures.">
          {/* Grid And Axis */}
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} stroke="var(--color-border-default)" strokeWidth="1" />
              <text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end" fontSize="11" fill="var(--color-text-muted)">
                {t ? formatUGXCompact(t).replace("UGX ", "") : "0"}
              </text>
            </g>
          ))}

          {/* Bars */}
          {months.map((m, i) => {
            const x = PAD.left + slot * i + (slot - barW) / 2;
            let acc = 0;
            const segs = SERIES.map((s) => {
              const y0 = y(acc);
              acc += m[s.key] ?? 0;
              const y1 = y(acc);
              return { ...s, top: y1, height: Math.max(0, y0 - y1 - GAP) };
            });
            const lastIdx = segs.length - 1;
            return (
              <g key={m.month} opacity={hover === null || hover === i ? 1 : 0.45} className="transition-opacity">
                {segs.map((s, si) => (
                  <rect
                    key={s.key}
                    x={x}
                    y={s.top}
                    width={barW}
                    height={s.height}
                    rx={si === lastIdx ? 4 : 0}
                    fill={s.color}
                  />
                ))}
                <text x={x + barW / 2} y={H - 8} textAnchor="middle" fontSize="11" fill="var(--color-text-muted)">{monthLabel(m.month)}</text>
                {/* Hit area wider than the bar */}
                <rect
                  x={PAD.left + slot * i}
                  y={PAD.top}
                  width={slot}
                  height={plotH}
                  fill="transparent"
                  tabIndex={0}
                  aria-label={`${monthLabel(m.month)}: ${formatUGX(total(m))}`}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                  className="cursor-default outline-none"
                />
              </g>
            );
          })}
        </svg>

        {/* Tooltip */}
        {hover !== null && (
          <div
            role="status"
            className="pointer-events-none absolute top-0 z-10 w-52 rounded-xl border border-border-subtle bg-surface-elevated p-3 text-xs shadow-2xl"
            style={{ left: `clamp(0px, calc(${((PAD.left + slot * hover + slot / 2) / W) * 100}% - 6.5rem), calc(100% - 13rem))` }}
          >
            <p className="mb-2 font-bold text-text-primary">
              {new Intl.DateTimeFormat("en-UG", { month: "long", year: "numeric" }).format(new Date(`${months[hover].month}-01T00:00:00`))}
            </p>
            {[...SERIES].reverse().map((s) => (
              <p key={s.key} className="flex items-center justify-between gap-3 text-text-secondary">
                <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-sm" style={{ background: s.color }} />{s.label}</span>
                <span className="tabular-nums text-text-primary">{formatUGX(months[hover][s.key])}</span>
              </p>
            ))}
            <p className="mt-2 flex justify-between border-t border-border-default pt-2 font-bold text-text-primary">
              <span>Total</span><span className="tabular-nums">{formatUGX(total(months[hover]))}</span>
            </p>
          </div>
        )}
      </div>

      {/* Table View */}
      <details className="mt-3 text-xs">
        <summary className="inline-flex min-h-9 cursor-pointer items-center font-bold text-text-muted hover:text-text-primary">View as table</summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-left tabular-nums">
            <thead className="text-text-muted">
              <tr><th className="py-1.5 pr-3 font-semibold">Month</th>{SERIES.map((s) => <th key={s.key} className="py-1.5 pr-3 font-semibold">{s.label}</th>)}<th className="py-1.5 font-semibold">Total</th></tr>
            </thead>
            <tbody className="text-text-secondary">
              {months.map((m) => (
                <tr key={m.month} className="border-t border-border-default">
                  <td className="py-1.5 pr-3">{monthLabel(m.month)}</td>
                  {SERIES.map((s) => <td key={s.key} className="py-1.5 pr-3">{formatUGX(m[s.key] ?? 0)}</td>)}
                  <td className="py-1.5 font-semibold text-text-primary">{formatUGX(total(m))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </Panel>
  );
}
