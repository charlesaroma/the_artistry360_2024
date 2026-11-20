/* Resend Tickets Dialog */
// Emails a sale's whole order again. Shows how the last email went, and
// takes a corrected address if the buyer's was wrong (it replaces the old one
// on the order, so later resends go there too).
import { useState } from "react";

import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import Modal from "@/components/ui/Modal";
import { useResendTickets } from "@/store/tanstackStore/queries/admin";
import { emailStatusOf } from "./saleColumns";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ResendDialog({ sale, onClose }) {
  const resend = useResendTickets();
  const [changing, setChanging] = useState(false);
  const [to, setTo] = useState("");
  const [error, setError] = useState("");
  const last = emailStatusOf(sale);

  const send = async (e) => {
    e.preventDefault();
    const address = changing ? to.trim() : "";
    if (changing && !EMAIL.test(address)) return setError("Enter a valid email address.");
    setError("");
    try {
      await resend.mutateAsync({ code: sale.code, ...(address ? { to: address } : {}) });
      onClose();
    } catch (err) {
      setError(err.message || "The email didn't go. Try again in a moment.");
    }
  };

  return (
    <Modal isOpen onClose={onClose} title="Email the tickets again" size="sm" dismissable={!resend.isPending}>
      <form onSubmit={send} noValidate className="flex flex-col gap-5">
        <div className="rounded-2xl border border-border-subtle p-4 text-sm">
          <p className="font-semibold text-text-primary">{sale.buyerName}</p>
          <p className="break-all text-text-secondary">{sale.email || "No email address"}</p>
          <p className="mt-1 text-xs text-text-muted">Order {sale.orderRef}: every ticket in it that isn't void, with the PDF.</p>
          {last && <p className={`mt-3 text-xs font-semibold ${last.tone}`}>{last.label}</p>}
          {sale.emailStatus === "failed" && sale.emailError && <p className="mt-1 text-xs text-text-muted">{sale.emailError}</p>}
        </div>

        {changing ? (
          <Field
            label="Send to"
            type="email"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            error={error}
            autoFocus
            maxLength={120}
            hint="Replaces the address on this order, so later resends go here too."
          />
        ) : (
          <>
            <button type="button" onClick={() => setChanging(true)} className="w-fit cursor-pointer text-xs font-bold text-brand hover:underline">
              Send to a different address
            </button>
            {error && <p role="alert" className="text-xs font-semibold text-danger">{error}</p>}
          </>
        )}

        <Button type="submit" loading={resend.isPending} disabled={!sale.email && !changing} className="w-full">Send tickets</Button>
      </form>
    </Modal>
  );
}
