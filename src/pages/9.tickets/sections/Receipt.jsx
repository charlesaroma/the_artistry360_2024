/* Receipt */
// What was bought, from whom, and what was paid: kept with the tickets so a
// buyer can print it or show it. Lines come from the event's ticket types;
// the order's reference and totals come from the payment.
import { formatUGX } from "@/utils/formatCurrency";
import { FEE_LABEL } from "@/utils/charges";
import { DEFAULT_TERMS, priceLabel } from "@/utils/tickets";
import { formatDateTime } from "@/utils/format";

function Row({ label, children, strong }) {
  return (
    <div className={`flex items-baseline justify-between gap-4 py-2 ${strong ? "text-text-primary" : "text-text-secondary"}`}>
      <dt className="text-small">{label}</dt>
      <dd className={`text-right text-small ${strong ? "font-mono text-lg font-bold" : "font-mono"}`}>{children}</dd>
    </div>
  );
}

export default function Receipt({ tickets, event, receipt }) {
  if (!receipt?.reference) return null;
  // One line per type: "2 × Regular".
  const lines = Object.values(tickets.reduce((m, t) => {
    const price = event.types?.find((x) => x.id === t.typeId)?.priceUGX ?? 0;
    m[t.typeId] ??= { name: t.typeName, qty: 0, price };
    m[t.typeId].qty += 1;
    return m;
  }, {}));
  const subtotal = receipt.amountUGX ?? lines.reduce((n, l) => n + l.qty * l.price, 0);

  return (
    <section aria-labelledby="receipt" className="rounded-3xl border border-white/10 bg-surface-card/60 p-6 sm:p-7 print:break-inside-avoid">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="receipt" className="text-xs font-bold uppercase tracking-widest text-text-secondary">Receipt</h3>
        <p className="font-mono text-xs text-text-muted">{receipt.reference}</p>
      </div>
      <dl className="divide-y divide-white/5">
        <Row label="Event">{event.title}</Row>
        <Row label="Organised by">{event.organizer || "The Artistry360"}</Row>
        {receipt.buyerName && <Row label="Bought by">{receipt.buyerName}</Row>}
        <Row label="Date">{formatDateTime(receipt.paidAt ?? new Date().toISOString())}</Row>
        {lines.map((l) => <Row key={l.name} label={`${l.qty} × ${l.name}`}>{l.price === 0 ? "Free" : priceLabel(l.qty * l.price, formatUGX)}</Row>)}
        {receipt.chargesUGX > 0 && <Row label={FEE_LABEL}>{formatUGX(receipt.chargesUGX)}</Row>}
        <Row label="Total paid" strong>{subtotal + (receipt.chargesUGX ?? 0) === 0 ? "Free" : formatUGX(subtotal + (receipt.chargesUGX ?? 0))}</Row>
      </dl>
      <p className="mt-4 whitespace-pre-line text-xs leading-relaxed text-text-muted">{event.terms || DEFAULT_TERMS}</p>
    </section>
  );
}
