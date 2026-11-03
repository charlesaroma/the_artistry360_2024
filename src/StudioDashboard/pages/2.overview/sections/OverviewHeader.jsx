/* Overview Header */
import { Link } from "react-router-dom";
import { CloudUpload, Newspaper, Rocket } from "lucide-react";

import { useAuth } from "@/store/context/AuthContext";

// Shortcuts to the most common jobs. Query params open the matching dialog on arrival.
const ACTIONS = [
  { label: "Upload video", to: "/studio/streaming?upload=1", icon: CloudUpload, primary: true },
  // Live classes are a later phase.
  // { label: "Schedule class", to: "/studio/live-classes", icon: CalendarPlus },
  { label: "New campaign", to: "/studio/voting/campaigns?new=1", icon: Rocket },
  { label: "Write article", to: "/studio/news", icon: Newspaper },
];

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default function OverviewHeader() {
  const { admin } = useAuth();
  const today = new Intl.DateTimeFormat("en-UG", { weekday: "long", day: "numeric", month: "long" }).format(new Date());

  return (
    <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p className="mb-1 text-xs font-bold uppercase tracking-widest text-text-muted">{today}</p>
        <h1 className="text-2xl font-bold text-text-primary md:text-3xl">
          {greeting()}{admin?.name ? `, ${admin.name}` : ""}
        </h1>
      </div>
      {/* Quick Actions */}
      <nav aria-label="Quick actions" className="flex flex-wrap gap-2">
        {ACTIONS.map(({ label, to, icon: Glyph, primary }) => (
          <Link key={label} to={to} className={primary ? "btn btn-primary px-4 py-2" : "btn btn-ghost px-4 py-2"}>
            <Glyph className="h-4 w-4" aria-hidden="true" /> {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
