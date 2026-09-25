/* Overview Header */
import { Link } from "react-router-dom";
import { CalendarPlus, CloudUpload, Newspaper, Rocket } from "lucide-react";

import { useAuth } from "@/context/AuthContext";

const ACTIONS = [
  { label: "Upload video", to: "/studio/streaming?upload=1", icon: CloudUpload, primary: true },
  { label: "Schedule class", to: "/studio/streaming?tab=live", icon: CalendarPlus },
  { label: "New campaign", to: "/studio/voting", icon: Rocket },
  { label: "Write article", to: "/studio/news", icon: Newspaper },
];

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default function OverviewHeader() {
  const { staff } = useAuth();
  const today = new Intl.DateTimeFormat("en-UG", { weekday: "long", day: "numeric", month: "long" }).format(new Date());

  return (
    <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p className="mb-1 text-xs font-bold uppercase tracking-widest text-text-muted">{today}</p>
        <h1 className="text-2xl font-bold text-text-primary md:text-3xl">
          {greeting()}, {staff?.name?.split(" ")[0] ?? "there"}
        </h1>
      </div>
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
