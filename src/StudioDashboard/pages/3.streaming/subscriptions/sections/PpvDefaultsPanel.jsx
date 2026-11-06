/* Pay-per-view Defaults Panel */
// The price stages a new pay-per-view title starts with. Each title can
// override them on its own form.
import { useState } from "react";

import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import Panel from "@/StudioDashboard/components/Panel";
import { setPpvDefaults, usePpvDefaults } from "@/StudioDashboard/lib/ppvDefaults";
import { PPV_DEFAULTS, RENTAL_HOURS } from "@/utils/streaming";

const FIELDS = [
  ["earlyUGX", "Early access price (UGX)", "Before the premiere date."],
  ["premiereUGX", "Premiere price (UGX)", "From the premiere date."],
  ["standardUGX", "Standard price (UGX)", "After the premiere stage."],
  ["premiereDays", "Premiere stage lasts (days)", "Then the standard price applies."],
];

export default function PpvDefaultsPanel() {
  const saved = usePpvDefaults();
  const [form, setForm] = useState(() => Object.fromEntries(Object.entries(saved).map(([k, v]) => [k, String(v)])));
  const [message, setMessage] = useState("");

  const save = () => {
    const v = Object.fromEntries(Object.keys(PPV_DEFAULTS).map((k) => [k, Number(form[k])]));
    if (!Object.values(v).every(Number.isInteger)) return setMessage("Use whole numbers.");
    if (v.standardUGX < 500) return setMessage("The standard price is at least UGX 500.");
    if (!(v.earlyUGX >= v.premiereUGX && v.premiereUGX >= v.standardUGX)) return setMessage("Prices should go down: early, then premiere, then standard.");
    if (v.premiereDays < 1 || v.premiereDays > 90) return setMessage("The premiere stage is 1 to 90 days.");
    setPpvDefaults(v);
    setMessage("Saved. New pay-per-view titles start with these.");
  };

  return (
    <Panel title="Pay-per-view defaults">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {FIELDS.map(([key, label, hint]) => (
          <Field key={key} label={label} type="number" inputMode="numeric" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} hint={hint} />
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <p role="status" className="text-xs text-text-muted">{message || `A viewer can watch for ${RENTAL_HOURS} hours after paying.`}</p>
        <Button onClick={save}>Save defaults</Button>
      </div>
    </Panel>
  );
}
