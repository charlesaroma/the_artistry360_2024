/* Record Payout */
import { useState } from "react";

import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import Modal from "@/components/ui/Modal";
import { useRecordMaintenancePayout } from "@/store/tanstackStore/queries/admin";
import { formatUGX } from "@/utils/formatCurrency";

const METHODS = ["MTN MoMo", "Airtel Money", "Bank transfer"];
const today = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);

/**
 * Record money already sent to the developers by hand. Only how it went and
 * its reference are kept, never a phone or account number. It splits by
 * their shares; it can't be more than the balance.
 */
export default function PayoutDialog({ summary, onClose }) {
  const record = useRecordMaintenancePayout();
  const [form, setForm] = useState({ amount: String(Math.max(0, summary.balanceUGX)), method: METHODS[0], reference: "", note: "", paidAt: today() });
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: key === "amount" ? e.target.value.replace(/\D/g, "") : e.target.value }));
  const amount = Number(form.amount);
  const fields = record.error?.details?.fieldErrors ?? {};
  // Each person's part, the way the server splits it: the last takes the rounding.
  const recipients = summary.rates.recipients;
  const parts = recipients.map((r, i) => {
    const before = recipients.slice(0, i).reduce((sum, x) => sum + Math.floor((amount * x.percent) / 100), 0);
    return { name: r.name, part: i === recipients.length - 1 ? amount - before : Math.floor((amount * r.percent) / 100) };
  });

  const submit = (e) => {
    e.preventDefault();
    record.mutate(
      { amountUGX: amount, method: form.method, reference: form.reference.trim(), note: form.note.trim() || undefined, paidAt: form.paidAt },
      { onSuccess: onClose },
    );
  };

  return (
    <Modal isOpen onClose={onClose} title="Record a payout" size="sm" dismissable={!record.isPending}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-5">
        <p className="text-sm text-text-secondary">Send the money first, by MoMo or bank, then record it here with its transaction reference. The balance is {formatUGX(summary.balanceUGX)}.</p>
        <Field label="Amount sent (UGX)" inputMode="numeric" input={{ value: form.amount, onChange: set("amount") }} error={fields.amountUGX?.[0]} />
        {amount > 0 && (
          <p className="-mt-3 text-xs text-text-muted">{parts.map((p) => `${p.name} ${formatUGX(p.part)}`).join(" · ")}</p>
        )}
        <Field label="Sent by" options={METHODS.map((m) => ({ value: m, label: m }))} input={{ value: form.method, onChange: set("method") }} error={fields.method?.[0]} />
        <Field label="Transaction reference" input={{ value: form.reference, onChange: set("reference") }} error={fields.reference?.[0]} hint="From the MoMo message or the bank slip." />
        <Field label="Date sent" type="date" input={{ value: form.paidAt, onChange: set("paidAt"), max: today() }} />
        <Field label="Note (optional)" input={{ value: form.note, onChange: set("note") }} />
        {record.error && !record.error.details?.fieldErrors && <p role="alert" className="text-sm font-semibold text-danger">{record.error.message}</p>}
        <Button type="submit" loading={record.isPending} disabled={amount < 1 || amount > summary.balanceUGX || form.reference.trim().length < 3} className="w-full">Record payout</Button>
      </form>
    </Modal>
  );
}
