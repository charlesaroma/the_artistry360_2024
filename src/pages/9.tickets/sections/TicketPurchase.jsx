/* Ticket Purchase */
// Pick how many of each type, give your details, pay. No account: PesaPal
// knows the payer. The price is only shown here; the server prices the order
// from the ticket types and checks the seats.
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useSearchParams } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import PriceBreakdown from "@/components/payments/PriceBreakdown";
import BeforeYouPay from "@/components/payments/BeforeYouPay";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import { useBuyTickets, useCharges, useUnlockTicketType } from "@/store/tanstackStore/queries/site";
import { FEE_LABEL } from "@/utils/charges";
import { formatUGX } from "@/utils/formatCurrency";
import { maxPerOrderOf, priceLabel, ticketWhen } from "@/utils/tickets";
import QuantityStepper from "./QuantityStepper";
import UnlockRow from "./UnlockRow";

const baseSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(80),
  email: z.string().trim().email("Enter a valid email: your tickets are sent there."),
  phone: z.string().trim().min(7, "Enter a phone number we can reach you on.").max(20),
});

/** What a required question needs to be answered: a choice made, a tick given, or some text. */
const requiredAnswer = (q) =>
  q.kind === "agree"
    ? z.string().refine((v) => v === "Yes", "Please tick this to continue.")
    : z.string().trim().min(1, q.kind === "choice" ? "Please choose one." : "Please answer this.").max(120);

/** The buyer's details plus an answer per question; a required one cannot be blank. */
const schemaFor = (questions = []) =>
  baseSchema.extend({
    answers: z.object(Object.fromEntries(questions.map((q) => [q.id, q.required ? requiredAnswer(q) : z.string().trim().max(120)]))),
  });

function Step({ n }) {
  return <span className="grid h-6 w-6 place-items-center rounded-full bg-brand text-xs font-bold text-black" aria-hidden="true">{n}</span>;
}

export default function TicketPurchase({ event, onIssued, onCheckout }) {
  const limit = maxPerOrderOf(event);
  const [qty, setQty] = useState({});
  const [unlocked, setUnlocked] = useState({}); // typeId -> { code, remaining } for locked types the buyer opened
  const [error, setError] = useState("");
  const buy = useBuyTickets();

  // A school's own link (/tickets/:id?type=…&code=…): the code is read once, taken off the address (so it is not
  // left in history or a screenshot), and tried on the locked options. A wrong or used-up code leaves the box
  // filled in with the usual message. Only one request per option; the server answers every failure the same way.
  const [params, setParams] = useSearchParams();
  const [fromLink] = useState(() => ({ code: (params.get("code") ?? "").trim(), type: params.get("type") ?? "" }));
  const lockedOpen = event.types.filter((t) => t.locked && t.window === "open" && !t.soldOut);
  const [linking, setLinking] = useState(Boolean(fromLink.code) && lockedOpen.length > 0);
  const [linkFailed, setLinkFailed] = useState(null); // { typeId, code, message }
  const unlock = useUnlockTicketType();
  useEffect(() => {
    if (params.has("code") || params.has("type")) setParams((p) => { p.delete("code"); p.delete("type"); return p; }, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on arrival
  }, []);
  useEffect(() => {
    if (!fromLink.code) return undefined;
    if (lockedOpen.length === 0) return undefined;
    // The option named in the link first, then any other locked one.
    const order = [...lockedOpen.filter((t) => t.id === fromLink.type), ...lockedOpen.filter((t) => t.id !== fromLink.type)];
    let cancelled = false;
    (async () => {
      let message = "";
      for (const t of order) {
        try {
          const { remaining } = await unlock.mutateAsync({ eventId: event.id, typeId: t.id, code: fromLink.code });
          if (cancelled) return;
          setUnlocked((c) => ({ ...c, [t.id]: { code: fromLink.code, remaining } }));
          setQty((q) => ({ ...q, [t.id]: Math.max(0, Math.min(1, remaining, t.seatsLeft)) }));
          setLinking(false);
          return;
        } catch (e) {
          message = e?.message || "We could not check that code. Check your connection and try again.";
        }
      }
      if (cancelled) return;
      setLinkFailed({ typeId: order[0].id, code: fromLink.code, message });
      setLinking(false);
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on arrival
  }, []);

  const { register, control, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schemaFor(event.questions)), defaultValues: { name: "", email: "", phone: "", answers: {} } });

  const count = Object.values(qty).reduce((n, v) => n + v, 0);
  const subtotal = event.types.reduce((sum, t) => sum + (qty[t.id] ?? 0) * t.priceUGX, 0);
  const charges = useCharges(subtotal);
  const closed = event.status === "Closed" || event.soldOut;
  const free = count > 0 && subtotal === 0;
  const isLocked = (t) => Boolean(t.locked) && !unlocked[t.id];
  const canBuy = (t) => t.window === "open" && !t.soldOut && !isLocked(t);
  // Seats, the order limit and, for a locked type, what its code still allows.
  const codeRoom = (t) => (t.locked ? unlocked[t.id]?.remaining ?? 0 : Infinity);

  // One tap, applied to the latest counts: the type's seats left and the order's overall limit both hold.
  const step = (type, delta) =>
    setQty((q) => {
      const total = Object.values(q).reduce((n, v) => n + v, 0);
      const mine = q[type.id] ?? 0;
      const room = canBuy(type) ? Math.min(type.seatsLeft, codeRoom(type), limit - (total - mine)) : 0;
      return { ...q, [type.id]: Math.min(Math.max(0, mine + delta), Math.max(0, room)) };
    });

  const submit = handleSubmit(async ({ answers, ...buyer }) => {
    setError("");
    if (count < 1) return setError("Choose at least one ticket.");
    try {
      const items = event.types
        .map((t) => ({ typeId: t.id, qty: qty[t.id] ?? 0, ...(t.locked && unlocked[t.id] ? { accessCode: unlocked[t.id].code } : {}) }))
        .filter((i) => i.qty > 0);
      const result = await buy.mutateAsync({ eventId: event.id, items, buyer, answers });
      // Live: the PesaPal window. Demo: the tickets, already issued.
      // A free order has nothing to pay: the tickets come straight back.
      if ("redirectUrl" in result) onCheckout({ ...result, amountUGX: charges.totalUGX, label: `${count} ticket${count > 1 ? "s" : ""} · ${event.title}` });
      else onIssued(result.tickets, { reference: result.reference, amountUGX: result.amountUGX, buyerName: buyer.name, paidAt: new Date().toISOString() });
    } catch (e) {
      setError(e?.message || "We could not start the payment. Check your connection and try again.");
    }
  });

  if (closed) {
    return (
      <div className="rounded-3xl border border-white/10 bg-surface-card p-6 text-center">
        <h2 className="text-subheading text-text-primary">{event.status === "Closed" ? "Sales are closed" : "Sold out"}</h2>
        <p className="mt-2 text-small text-text-secondary">{event.status === "Closed" ? "Tickets for this are no longer on sale." : "Every ticket has been taken."}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6 rounded-3xl border border-white/10 bg-surface-card p-5 sm:p-6">
      <fieldset className="flex flex-col gap-4">
        <legend className="mb-1 flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-text-secondary"><Step n={1} /> Choose tickets</legend>
        {linking && <p role="status" className="text-caption font-semibold text-text-secondary">Checking your code…</p>}
        {event.types.map((t) => {
          // A locked type (not sold out, on sale) waits for its code before it can be chosen.
          if (isLocked(t) && t.window === "open" && !t.soldOut) {
            const failed = linkFailed?.typeId === t.id ? linkFailed : null;
            return <UnlockRow key={`${t.id}${failed ? "-retry" : ""}`} eventId={event.id} type={t} initialCode={failed?.code} initialError={failed?.message} onUnlocked={(u) => setUnlocked((c) => ({ ...c, [t.id]: u }))} />;
          }
          const others = count - (qty[t.id] ?? 0);
          const max = Math.max(0, Math.min(t.seatsLeft, codeRoom(t), limit - others));
          return (
            <div key={t.id} className={`flex items-center justify-between gap-3 ${canBuy(t) ? "" : "opacity-70"}`}>
              <div className="min-w-0">
                <p className="text-body font-semibold text-text-primary">{t.name}</p>
                {t.perk && <p className="text-small text-text-secondary">{t.perk}</p>}
                <p className="font-mono text-small text-text-secondary">{priceLabel(t.priceUGX, formatUGX)}</p>
                {t.window === "upcoming" ? <p className="text-caption font-bold uppercase tracking-widest text-info">Opens {ticketWhen(t.onSaleFrom)}</p>
                  : t.window === "ended" ? <p className="text-caption font-bold uppercase tracking-widest text-text-muted">Sales ended</p>
                  : t.soldOut ? <p className="text-caption font-bold uppercase tracking-widest text-danger">Sold out</p>
                  : <>
                      {t.onSaleUntil && <p className="text-caption text-warning">Until {ticketWhen(t.onSaleUntil)}</p>}
                      {t.seatsLeft <= 10 && <p className="text-caption text-warning">Only {t.seatsLeft} left</p>}
                      {t.locked && unlocked[t.id] && <p className="text-caption font-semibold text-success">Unlocked: your code covers {unlocked[t.id].remaining} ticket{unlocked[t.id].remaining === 1 ? "" : "s"}</p>}
                    </>}
              </div>
              {canBuy(t) && <QuantityStepper label={t.name} value={qty[t.id] ?? 0} max={max} onStep={(d) => step(t, d)} />}
            </div>
          );
        })}
        <p className="text-caption text-text-muted">Up to {limit} tickets at a time.{event.types.some((t) => t.priceUGX > 0) && ` A ${FEE_LABEL.toLowerCase()} is added at checkout.`}</p>
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className="mb-1 flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-text-secondary"><Step n={2} /> Your details</legend>
        <Field label="Full name" autoComplete="name" input={register("name")} error={errors.name?.message} />
        <Field label="Email" type="email" autoComplete="email" input={register("email")} error={errors.email?.message} hint="Your tickets are sent here." />
        <Field label="Phone" type="tel" inputMode="tel" autoComplete="tel" input={register("phone")} error={errors.phone?.message} />
        {(event.questions ?? []).map((q) => (
          q.kind === "agree"
            ? (
              <Controller
                key={q.id}
                name={`answers.${q.id}`}
                control={control}
                render={({ field }) => (
                  <div className="flex flex-col gap-1.5">
                    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
                      <input type="checkbox" checked={field.value === "Yes"} onChange={(e) => field.onChange(e.target.checked ? "Yes" : "")} onBlur={field.onBlur} aria-invalid={Boolean(errors.answers?.[q.id]) || undefined} className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-brand" />
                      <span className="text-small text-text-primary">{q.label}{q.required ? "" : " (optional)"}</span>
                    </label>
                    {errors.answers?.[q.id]?.message && <p role="alert" className="text-caption font-semibold text-danger">{errors.answers[q.id].message}</p>}
                  </div>
                )}
              />
            )
          : q.kind === "choice"
            ? <Field key={q.id} label={q.required ? q.label : `${q.label} (optional)`} options={[{ value: "", label: "Choose…" }, ...(q.options ?? []).map((o) => ({ value: o, label: o }))]} input={register(`answers.${q.id}`)} error={errors.answers?.[q.id]?.message} />
            : <Field key={q.id} label={q.required ? q.label : `${q.label} (optional)`} input={register(`answers.${q.id}`)} error={errors.answers?.[q.id]?.message} />
        ))}
      </fieldset>

      {count > 0 && !free && <PriceBreakdown label={`${count} ticket${count > 1 ? "s" : ""}`} charges={charges} />}
      {count > 0 && !free && <BeforeYouPay totalUGX={charges.totalUGX} />}
      {error && <p role="alert" className="text-small font-semibold text-danger">{error}</p>}
      <Button type="submit" loading={buy.isPending} disabled={count < 1} className="w-full">
        {count < 1 ? "Choose a ticket" : free ? `Get ${count} free ticket${count > 1 ? "s" : ""}` : `Pay ${formatUGX(charges.totalUGX)}`}
      </Button>
      <p className="text-center text-caption text-text-muted">{free ? "Free: no payment needed. Your tickets are sent to your email." : "Secure payment by PesaPal: MTN MoMo, Airtel Money or card."}</p>
    </form>
  );
}
