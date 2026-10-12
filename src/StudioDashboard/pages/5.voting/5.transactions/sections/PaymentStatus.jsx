/* Payment Status Chip */
import { PAYMENT_STATUS } from "./paymentFields";

export default function PaymentStatus({ status }) {
  const { label, chip } = PAYMENT_STATUS[status] ?? PAYMENT_STATUS.pending;
  return <span className={`inline-flex w-fit rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase tracking-widest ${chip}`}>{label}</span>;
}
