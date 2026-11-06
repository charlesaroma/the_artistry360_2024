/* Ticket Form */
// Post a ticket: the image, what it is for, when and where, and its types
// (Regular, VIP…) with a price and seats each.
import { useState } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";

import PhotoField from "@/components/dashboard/PhotoField";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import { cn } from "@/utils/cn";
import { formatUGX } from "@/utils/formatCurrency";
import { fromTicketForm, TYPE_PRESETS, ticketSchema, toTicketForm } from "./ticketSchema";

const STATUSES = [
  { value: "Draft", label: "Draft", hint: "Only visible in the Studio." },
  { value: "On sale", label: "On sale", hint: "Live on the Tickets page; people can buy." },
  { value: "Closed", label: "Closed", hint: "Still visible, but sales are off." },
];

export default function TicketForm({ event, onSave, onCancel }) {
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState("");
  const { register, control, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(ticketSchema), defaultValues: toTicketForm(event) });
  const { fields, append, remove } = useFieldArray({ control, name: "types" });
  const qs = useFieldArray({ control, name: "questions" });
  const status = useWatch({ control, name: "status" });
  const types = useWatch({ control, name: "types" });
  const capacity = (types ?? []).reduce((n, t) => n + (Number(t.seats) || 0), 0);
  const potential = (types ?? []).reduce((n, t) => n + (Number(t.seats) || 0) * (Number(t.priceUGX) || 0), 0);

  const submit = handleSubmit(async (values) => {
    setSaving(true);
    setProblem("");
    try {
      await onSave(fromTicketForm(values));
    } catch (e) {
      setProblem(e?.message || "That did not save. Try again.");
      setSaving(false);
    }
  });

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <Field label="Title" input={register("title")} error={errors.title?.message} placeholder="e.g. Kings & Queens: Premiere Night" />
      <Field label="What it is for" as="textarea" rows={4} input={register("description")} error={errors.description?.message} hint="Shown on the ticket page: what people are paying to attend, and what each type includes." />

      <Controller
        name="image"
        control={control}
        render={({ field }) => (
          <PhotoField label="Image" value={field.value} onChange={field.onChange} error={errors.image?.message} aspect="aspect-4/3" maxWidth={1600} hint="JPG, PNG or WebP up to 10 MB. A landscape (4:3) image fits best." />
        )}
      />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Field label="Date and time (optional)" type="datetime-local" input={register("startsAt")} error={errors.startsAt?.message} />
        <Field label="Venue (optional)" input={register("venue")} error={errors.venue?.message} placeholder="e.g. Cinema Hall, Kampala" />
      </div>

      <Field label="Organised by (optional)" input={register("organizer")} error={errors.organizer?.message} placeholder="The Artistry360" hint="Shown on the ticket page, the tickets and the receipt. Leave empty for The Artistry360; type a partner or campaign name for an event run with them." />

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-xs font-bold uppercase tracking-widest text-text-secondary">Ticket types</legend>
        {fields.map((f, i) => (
          <div key={f.id} className="flex flex-col gap-3 rounded-2xl border border-white/10 p-4">
            <Field label="Name" input={register(`types.${i}.name`)} error={errors.types?.[i]?.name?.message} placeholder="Regular, VIP…" />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Price (UGX)" type="number" inputMode="numeric" step={500} input={register(`types.${i}.priceUGX`)} error={errors.types?.[i]?.priceUGX?.message} hint={Number(types?.[i]?.priceUGX) === 0 ? "Free: no payment is taken." : "0 makes it free."} />
              <Field label="Seats" type="number" inputMode="numeric" input={register(`types.${i}.seats`)} error={errors.types?.[i]?.seats?.message} hint={f.sold ? `${f.sold} sold` : undefined} />
            </div>
            <Field label="What it includes (optional)" input={register(`types.${i}.perk`)} error={errors.types?.[i]?.perk?.message} placeholder="e.g. Front rows and a meet-and-greet" />
            <details className="group rounded-xl border border-white/10 px-4 open:pb-4" open={Boolean(types?.[i]?.onSaleFrom || types?.[i]?.onSaleUntil)}>
              <summary className="flex min-h-11 cursor-pointer items-center text-xs font-bold uppercase tracking-widest text-text-secondary hover:text-brand">Sales window (optional)</summary>
              <p className="mb-3 text-xs text-text-muted">For an early-bird price: buyers can pick this type only between these times. Leave both empty to sell it whenever the ticket is on sale.</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field label="Opens" type="datetime-local" input={register(`types.${i}.onSaleFrom`)} error={errors.types?.[i]?.onSaleFrom?.message} />
                <Field label="Closes" type="datetime-local" input={register(`types.${i}.onSaleUntil`)} error={errors.types?.[i]?.onSaleUntil?.message} />
              </div>
            </details>
            <button
              type="button"
              onClick={() => remove(i)}
              disabled={fields.length === 1 || Boolean(f.sold)}
              title={f.sold ? "Tickets were sold: this type cannot be removed" : undefined}
              className="inline-flex min-h-11 w-fit cursor-pointer items-center gap-2 text-xs font-bold uppercase tracking-widest text-text-muted hover:text-danger disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" /> Remove type
            </button>
          </div>
        ))}
        {errors.types?.message && <p role="alert" className="text-xs font-semibold text-danger">{errors.types.message}</p>}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-widest text-text-muted">Add</span>
          {TYPE_PRESETS.map((p) => (
            <Button key={p.label} variant="ghost" onClick={() => append({ ...p.type, onSaleFrom: "", onSaleUntil: "" })}><Plus className="h-4 w-4" aria-hidden="true" /> {p.label}</Button>
          ))}
        </div>
        <p className="text-xs text-text-muted">Tip for an early-bird: give it a small number of seats (say 50) and, below it, a Regular type that opens when the early bird ends. Once the early bird sells out or its window closes, people can only pick Regular.</p>
        <p className="rounded-xl bg-white/5 px-4 py-3 text-sm text-text-secondary">
          <strong className="text-text-primary">{capacity.toLocaleString("en-UG")}</strong> seats in total · up to <strong className="font-mono text-text-primary">{formatUGX(potential)}</strong> if everything sells (before PesaPal charges).
        </p>
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-xs font-bold uppercase tracking-widest text-text-secondary">Questions for buyers (optional)</legend>
        <p className="text-xs text-text-muted">Asked once per order at checkout, e.g. "T-shirt size" or "Name for the certificate". The answers show in the sales list and the CSV.</p>
        {qs.fields.map((q, i) => (
          <div key={q.id} className="flex flex-col gap-3 rounded-2xl border border-white/10 p-4 sm:flex-row sm:items-end">
            <Field label="Question" className="flex-1" input={register(`questions.${i}.label`)} error={errors.questions?.[i]?.label?.message} />
            <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-text-secondary"><input type="checkbox" className="h-4 w-4 cursor-pointer accent-brand" {...register(`questions.${i}.required`)} /> Required</label>
            <button type="button" onClick={() => qs.remove(i)} aria-label="Remove question" className="grid h-11 w-11 cursor-pointer place-items-center rounded-lg text-text-muted hover:bg-danger-muted hover:text-danger"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
          </div>
        ))}
        {qs.fields.length < 5 && <Button variant="ghost" onClick={() => qs.append({ label: "", required: false })} className="w-fit"><Plus className="h-4 w-4" aria-hidden="true" /> Add a question</Button>}
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-xs font-bold uppercase tracking-widest text-text-secondary">Status</legend>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {STATUSES.map((o) => (
            <label key={o.value} className={cn("flex min-h-11 cursor-pointer flex-col gap-1 rounded-xl border p-4 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-brand", status === o.value ? "border-brand bg-brand/10" : "border-white/10 hover:border-white/30")}>
              <input type="radio" value={o.value} className="sr-only" {...register("status")} />
              <span className="text-sm font-bold text-text-primary">{o.label}</span>
              <span className="text-xs text-text-muted">{o.hint}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {problem && <p role="alert" className="text-sm font-semibold text-danger">{problem}</p>}
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={saving}>{event ? "Save changes" : "Post ticket"}</Button>
      </div>
    </form>
  );
}
