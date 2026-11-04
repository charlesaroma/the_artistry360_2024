/* Charge Rates */
import { useState } from "react";

import Panel from "@/StudioDashboard/components/Panel";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import { useAuth } from "@/store/context/AuthContext";
import { useSetChargeRates } from "@/store/tanstackStore/queries/admin";
import { chargesFor } from "@/utils/charges";
import { formatUGX } from "@/utils/formatCurrency";

/**
 * The charges added on top of every price, and when a payout is due. Only a
 * Super Admin changes them; new payments use the new rates, past ones keep
 * theirs.
 */
export default function RatesPanel({ rates }) {
  const { admin } = useAuth();
  const canEdit = admin.role === "super-admin";
  const save = useSetChargeRates();
  const [form, setForm] = useState(null);
  const shown = form ?? { pesapal: String(rates.pesapalPercent), maintenance: String(rates.maintenancePercent), threshold: String(rates.payoutThresholdUGX) };
  const set = (key) => (e) => setForm({ ...shown, [key]: e.target.value });
  const next = { pesapalPercent: Number(shown.pesapal), maintenancePercent: Number(shown.maintenance), payoutThresholdUGX: Number(shown.threshold) };
  const valid = Object.values(next).every((v) => Number.isFinite(v) && v >= 0) && next.pesapalPercent < 20 && next.maintenancePercent <= 50;
  const example = chargesFor(10000, valid ? next : rates);

  return (
    <Panel title="Charges">
      <div className="flex flex-col gap-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="PesaPal fee (%)" inputMode="decimal" input={{ value: shown.pesapal, onChange: set("pesapal"), readOnly: !canEdit }} />
          <Field label="System maintenance (%)" inputMode="decimal" input={{ value: shown.maintenance, onChange: set("maintenance"), readOnly: !canEdit }} />
          <Field label="Payout due at (UGX)" inputMode="numeric" input={{ value: shown.threshold, onChange: set("threshold"), readOnly: !canEdit }} />
        </div>
        <p className="text-xs text-text-muted">
          Added on top of every payment, for {rates.recipients.map((r) => `${r.name} (${r.percent}%)`).join(" and ")}. For example, {formatUGX(10000)} of votes is paid as {formatUGX(example.totalUGX)}: {formatUGX(example.chargesUGX)} in charges.
          {canEdit ? " New payments use new rates; past ones keep theirs." : " Only a Super Admin changes these."}
        </p>
        {save.error && <p role="alert" className="text-sm font-semibold text-danger">{save.error.message}</p>}
        {canEdit && form && (
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setForm(null)}>Cancel</Button>
            <Button loading={save.isPending} disabled={!valid} onClick={() => save.mutate(next, { onSuccess: () => setForm(null) })}>Save rates</Button>
          </div>
        )}
      </div>
    </Panel>
  );
}
