/* Payout Form */
import { useState } from "react";

import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import Modal from "@/components/ui/Modal";
import { useRequestPayout } from "@/store/tanstackStore/queries/organizer";
import { formatUGX } from "@/utils/formatCurrency";

const METHODS = ["MTN MoMo", "Airtel Money", "Bank transfer"];

/** Ask to be paid an ended campaign's share: where to send it, and to whom. */
export default function PayoutForm({ payout, defaults, onClose }) {
  const { request, busy } = useRequestPayout();
  const [values, setValues] = useState({ method: "MTN MoMo", accountName: defaults.accountName, accountNumber: defaults.accountNumber });
  const [error, setError] = useState("");
  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));
  const bank = values.method === "Bank transfer";

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await request({ campaignId: payout.campaignId, ...values });
      onClose();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Modal isOpen onClose={onClose} title={`Request ${formatUGX(payout.availableUGX)}`} size="sm" dismissable={!busy}>
      <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
        <p className="text-sm text-text-secondary">For <strong className="text-text-primary">{payout.title}</strong>: your {payout.sharePercent}% share of {formatUGX(payout.revenueUGX)}. The team usually pays within 3 working days.</p>
        <Field label="Pay me by" options={METHODS.map((m) => ({ value: m, label: m }))} input={{ value: values.method, onChange: set("method") }} />
        <Field label="Name on the account" input={{ value: values.accountName, onChange: set("accountName") }} />
        <Field label={bank ? "Bank, branch and account number" : "Mobile money number"} type={bank ? "text" : "tel"} input={{ value: values.accountNumber, onChange: set("accountNumber") }} placeholder={bank ? "e.g. Stanbic, Kampala Road, 9030012345678" : "+256 772 000 000"} />
        {error && <p role="alert" className="text-sm font-semibold text-danger">{error}</p>}
        <Button type="submit" loading={busy} className="w-full">Request payout</Button>
      </form>
    </Modal>
  );
}
