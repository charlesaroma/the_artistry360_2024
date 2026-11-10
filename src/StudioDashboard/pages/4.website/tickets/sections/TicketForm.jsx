/* Ticket Form */
// Post any kind of ticketed event: premiere, concert, workshop, conference,
// fundraiser. Five clear steps (the basics, date and place, tickets, checkout
// questions, rules and publishing) in a dialog with a fixed save bar.
import { useState } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";

import PhotoField from "@/components/dashboard/PhotoField";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import Modal from "@/components/ui/Modal";
import { eventTicketLink, newsResource, ticketEndsAt, useCollection } from "@/store/tanstackStore/queries/admin";
import { cn } from "@/utils/cn";
import { formatUGX } from "@/utils/formatCurrency";
import { isUnlimited, MAX_TICKETS_CEILING, TICKET_CATEGORIES } from "@/utils/tickets";
import FormSection from "./FormSection";
import QuestionRow from "./QuestionRow";
import TypeRow from "./TypeRow";
import { fromTicketForm, QUESTION_PRESETS, TYPE_PRESETS, ticketSchema, toTicketForm } from "./ticketSchema";

const STATUSES = [
  { value: "Draft", label: "Draft", hint: "Only you can see it, here in the Studio." },
  { value: "On sale", label: "On sale", hint: "Live on the Tickets page; people can buy." },
  { value: "Closed", label: "Closed", hint: "Still visible, but sales are off." },
];

const FORM_ID = "ticket-form";

// `prefill` starts a new ticket from something else (an article): it fills the form, nothing more.
export default function TicketForm({ event, prefill, onSave, onCancel }) {
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState("");
  const { register, control, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(ticketSchema), defaultValues: { ...toTicketForm(event), ...(event ? {} : prefill) } });
  const types = useFieldArray({ control, name: "types" });
  const questions = useFieldArray({ control, name: "questions" });
  const status = useWatch({ control, name: "status" });
  const watched = useWatch({ control, name: "types" });
  // A type with no limit has no total and no "if everything sells".
  const noLimit = (watched ?? []).some((t) => isUnlimited(t.seats));
  const seatsTotal = (watched ?? []).reduce((n, t) => n + (Number(t.seats) || 0), 0);
  const potential = (watched ?? []).reduce((n, t) => n + (Number(t.seats) || 0) * (Number(t.priceUGX) || 0), 0);

  // Optional: the news event this ticket is for. A ticket belongs to one article; choosing another moves it.
  const articles = useCollection(newsResource);
  const linkedArticle = event ? articles.items.find((a) => a.ticketEventId === event.id) : null;
  const [chosenArticle, setChosenArticle] = useState(null); // null = untouched
  const articleId = chosenArticle ?? linkedArticle?.id ?? "";
  const articleOptions = [
    { value: "", label: "No news event" },
    ...articles.items
      .filter((a) => a.category === "Event" || a.id === linkedArticle?.id)
      .map((a) => ({ value: a.id, label: `${a.title} · ${a.date}${a.ticketEventId && a.ticketEventId !== event?.id ? " · its current ticket moves here" : ""}` })),
  ];

  const submit = handleSubmit(
    async (values) => {
      setSaving(true);
      setProblem("");
      try {
        await onSave(fromTicketForm(values), eventTicketLink ? articleId : undefined);
      } catch (e) {
        setProblem(e?.message || "That did not save. Try again.");
        setSaving(false);
      }
    },
    () => setProblem("Some fields need attention. They are marked in red."),
  );

  const footer = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p role="alert" className="min-w-0 flex-1 text-sm font-semibold text-danger">{problem}</p>
      <div className="flex gap-3">
        <Button variant="ghost" onClick={onCancel} disabled={saving}>Cancel</Button>
        <Button type="submit" form={FORM_ID} loading={saving}>{event ? "Save changes" : status === "On sale" ? "Post and go on sale" : "Save ticket"}</Button>
      </div>
    </div>
  );

  return (
    <Modal isOpen onClose={onCancel} title={event ? `Edit ${event.title}` : "Post a ticket"} size="lg" dismissable={!saving} footer={footer}>
      <form id={FORM_ID} onSubmit={submit} noValidate className="flex flex-col gap-10">
        <FormSection n={1} title="The basics" description="What people will see first, on the list and on the event's page.">
          <Field label="Title" input={register("title")} error={errors.title?.message} placeholder="e.g. Opening Night Gala" />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <Field label="Kind of event" options={[...TICKET_CATEGORIES.map((c) => ({ value: c, label: c }))]} input={register("category")} error={errors.category?.message} />
            <Field label="Organised by (optional)" input={register("organizer")} error={errors.organizer?.message} placeholder="The Artistry360" hint="A partner or campaign name for an event run with others. Empty shows The Artistry360." />
          </div>
          <Field label="About the event" as="textarea" rows={5} input={register("description")} error={errors.description?.message} hint="What people are paying to attend, what to expect and what each ticket includes." />
          {eventTicketLink && articles.items.length > 0 && (
            <Field
              label="News event (optional)"
              options={articleOptions}
              input={{ value: articleId, onChange: (e) => setChosenArticle(e.target.value) }}
              hint="Link this to an event in News & Events so its page shows a Get tickets button. Leave empty if it has no news post."
            />
          )}
          <Controller
            name="image"
            control={control}
            render={({ field }) => (
              <PhotoField label="Poster image" value={field.value} onChange={field.onChange} error={errors.image?.message} aspect="aspect-square" fit="contain" maxWidth={1600} hint="JPG, PNG or WebP up to 10 MB. Any shape works: portrait, square or wide posters are shown whole." />
            )}
          />
        </FormSection>

        <FormSection n={2} title="Date and place" description="Optional: leave them empty for something with no fixed time.">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <Field label="Starts" type="datetime-local" input={register("startsAt")} error={errors.startsAt?.message} />
            {ticketEndsAt && <Field label="Ends (optional)" type="datetime-local" input={register("endsAt")} error={errors.endsAt?.message} hint="For something over several days, like a camp." />}
            <Field label="Venue" input={register("venue")} error={errors.venue?.message} placeholder="e.g. National Theatre, Kampala" />
          </div>
        </FormSection>

        <FormSection n={3} title="Tickets" description="Add as many kinds as you need: tiers, concessions, groups or free entry. Each has its own price and how many are available.">
          <div className="flex flex-col gap-4">
            {types.fields.map((f, i) => (
              <TypeRow key={f.id} i={i} field={f} register={register} control={control} errors={errors} onRemove={() => types.remove(i)} canRemove={types.fields.length > 1} />
            ))}
          </div>
          {errors.types?.message && <p role="alert" className="text-xs font-semibold text-danger">{errors.types.message}</p>}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-text-muted">Add</span>
            {TYPE_PRESETS.map((p) => (
              <Button key={p.label} variant="ghost" onClick={() => types.append({ ...p.type, onSaleFrom: "", onSaleUntil: "" })}><Plus className="h-4 w-4" aria-hidden="true" /> {p.label}</Button>
            ))}
            <Button variant="ghost" onClick={() => types.append({ name: "", priceUGX: 20000, seats: 50, perk: "", onSaleFrom: "", onSaleUntil: "" })}><Plus className="h-4 w-4" aria-hidden="true" /> Custom</Button>
          </div>
          <dl className="grid grid-cols-2 divide-x divide-white/10 border-y border-white/10 py-3">
            <div className="pr-4"><dt className="text-xs font-bold uppercase tracking-widest text-text-muted">Total tickets</dt><dd className="font-mono text-lg font-bold text-text-primary">{noLimit ? "No limit" : seatsTotal.toLocaleString("en-UG")}</dd></div>
            <div className="pl-4"><dt className="text-xs font-bold uppercase tracking-widest text-text-muted">If everything sells</dt><dd className="font-mono text-lg font-bold text-text-primary">{noLimit ? "—" : formatUGX(potential)}</dd></div>
          </dl>
          <p className="text-xs text-text-muted">An early-bird tier: give it a small number of tickets and a later-opening tier below it. When the early bird sells out or its window closes, only the next tier can be bought. Totals are before PesaPal charges.</p>
          <Field label="Most tickets in one order" type="number" inputMode="numeric" className="max-w-48" input={register("maxPerOrder")} error={errors.maxPerOrder?.message} hint={`1 to ${MAX_TICKETS_CEILING}.`} />
        </FormSection>

        <FormSection n={4} title="Checkout questions" description="Optional: ask buyers for anything you need to run the event. Asked once per order; answers appear in the sales list and the CSV.">
          <div className="flex flex-col gap-4">
            {questions.fields.map((f, i) => <QuestionRow key={f.id} i={i} register={register} control={control} errors={errors} onRemove={() => questions.remove(i)} />)}
          </div>
          {errors.questions?.message && <p role="alert" className="text-xs font-semibold text-danger">{errors.questions.message}</p>}
          {questions.fields.length < 8 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-widest text-text-muted">Add</span>
              {QUESTION_PRESETS.map((p) => <Button key={p.label} variant="ghost" onClick={() => questions.append({ ...p.question })}><Plus className="h-4 w-4" aria-hidden="true" /> {p.label}</Button>)}
              <Button variant="ghost" onClick={() => questions.append({ label: "", kind: "text", optionsText: "", required: false })}><Plus className="h-4 w-4" aria-hidden="true" /> Your own</Button>
            </div>
          )}
        </FormSection>

        <FormSection n={5} title="Rules and publishing" description="What buyers agree to, and whether the event is live.">
          <Field label="Terms and house rules (optional)" as="textarea" rows={4} input={register("terms")} error={errors.terms?.message} hint="Refunds, age limits, what not to bring. Shown on the event page and the receipt. Empty uses the standard terms." />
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
        </FormSection>
      </form>
    </Modal>
  );
}
