/* Monthly Earnings */
import Panel from "@/StudioDashboard/components/Panel";
import { formatUGX } from "@/utils/formatCurrency";

// Colour follows the source, as on the Overview's revenue chart (plans, rentals, votes).
const SERIES = [
  { key: "votes", label: "Votes", color: "var(--color-viz-3)" },
  { key: "vip", label: "VIP passes", color: "var(--color-viz-4)" },
  { key: "plans", label: "Plans", color: "var(--color-viz-1)" },
  { key: "rentals", label: "Rentals", color: "var(--color-viz-2)" },
  { key: "tickets", label: "Tickets", color: "var(--color-viz-5)" },
];
const monthLabel = (ym) => new Intl.DateTimeFormat("en-UG", { month: "long", year: "numeric" }).format(new Date(`${ym}-01T00:00:00`));
const total = (m) => SERIES.reduce((s, x) => s + (m[x.key] ?? 0), 0);

/** Maintenance earned each month, by where the payment came from. Newest first. */
export default function MonthlyEarnings({ months }) {
  const most = Math.max(1, ...months.map(total));
  return (
    <Panel title="Earned by month" className="h-full">
      <ul className="mb-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-text-secondary">
        {SERIES.map((s) => (
          <li key={s.key} className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: s.color }} aria-hidden="true" />{s.label}</li>
        ))}
      </ul>
      <ul className="flex flex-col gap-3">
        {[...months].reverse().map((m) => (
          <li key={m.month}>
            <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
              <span className="text-text-secondary">{monthLabel(m.month)}</span>
              <span className="font-mono tabular-nums text-text-primary">{formatUGX(total(m))}</span>
            </div>
            {/* The figures are beside each bar and in the payments list below. */}
            <div className="flex h-2 overflow-hidden rounded-full bg-border-default" aria-hidden="true">
              {SERIES.map((s) => m[s.key] > 0 && <span key={s.key} style={{ width: `${(m[s.key] / most) * 100}%`, background: s.color }} />)}
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
