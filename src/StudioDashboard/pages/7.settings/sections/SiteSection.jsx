/* Site Configuration */
import { Settings } from "lucide-react";

import SettingSection from "./SettingSection";

// What the sites run on. Fixed for now: the names are in the sites
// themselves, PesaPal charges in UGX, and every date runs on Kampala time.
const FIXED = [
  { label: "Site name", value: "The Artistry360" },
  { label: "Tagline", value: "Shaping Africa's Next Generation of Screen Talent" },
  { label: "Currency", value: "UGX: Ugandan Shilling" },
  { label: "Timezone", value: "Africa/Kampala (EAT)" },
];

export default function SiteSection() {
  return (
    <SettingSection icon={Settings} title="Site configuration">
      <dl className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {FIXED.map((f) => (
          <div key={f.label}>
            <dt className="mb-1 text-xs font-bold uppercase tracking-widest text-text-secondary">{f.label}</dt>
            <dd className="text-sm text-text-primary">{f.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-5 text-xs text-text-muted">These are fixed for now.</p>
    </SettingSection>
  );
}
