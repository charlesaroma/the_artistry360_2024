/* Setup Checklist */
import { Link } from "react-router-dom";
import { Check, Circle } from "lucide-react";

import { cn } from "@/utils/cn";

const STEPS = [
  { key: "details", label: "Title and description", tab: "setup" },
  { key: "banner", label: "Banner image", tab: "setup" },
  { key: "dates", label: "Voting dates", tab: "setup" },
  { key: "contestants", label: "At least 2 participants", tab: "contestants" },
  { key: "photos", label: "A photo for every participant", tab: "contestants" },
];

/** What's left before a draft can go live; each step links to where it's done. */
export default function SetupChecklist({ campaign, compact = false }) {
  const done = STEPS.filter((s) => campaign.checklist[s.key]).length;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-bold text-text-primary">Ready to publish</p>
        <span className="text-xs tabular-nums text-text-muted">{done} of {STEPS.length}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
        <div className="h-full rounded-full bg-brand transition-[width] duration-500" style={{ width: `${(done / STEPS.length) * 100}%` }} />
      </div>
      <ul className={cn("grid gap-1", !compact && "sm:grid-cols-2")}>
        {STEPS.map((s) => {
          const ok = campaign.checklist[s.key];
          return (
            <li key={s.key}>
              <Link to={`/organizer/campaigns/${campaign.id}/${s.tab}`} className={cn("flex min-h-9 items-center gap-2 rounded-lg px-2 text-sm transition-colors hover:bg-white/5", ok ? "text-success" : "text-text-secondary")}>
                {ok ? <Check className="h-4 w-4 shrink-0" aria-hidden="true" /> : <Circle className="h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />}
                {s.label}
                <span className="sr-only">{ok ? "(done)" : "(to do)"}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
