/* Ticket Editor › Event step */
// What people see first: the title, the kind of event, who runs it, what it is, the poster.
import { Controller, useFormContext } from "react-hook-form";

import PhotoField from "@/components/dashboard/PhotoField";
import Field from "@/components/ui/Field";
import { TICKET_CATEGORIES } from "@/utils/tickets";

/**
 * `newsLink`: { options, value, onChange } when this ticket can be linked to a News & Events article, else null.
 * `eventPost`: { value, onChange } to also make that post from this ticket, else null (it already has one).
 */
export default function BasicsStep({ newsLink, eventPost }) {
  const { register, control, formState: { errors } } = useFormContext();
  return (
    <div className="flex flex-col gap-6">
      <Field label="Title" input={register("title")} error={errors.title?.message} placeholder="e.g. The Holiday Camp Break" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Field label="Kind of event" options={TICKET_CATEGORIES.map((c) => ({ value: c, label: c }))} input={register("category")} error={errors.category?.message} />
        <Field label="Organised by (optional)" input={register("organizer")} error={errors.organizer?.message} placeholder="The Artistry360" hint="A partner or campaign name for an event run with others. Empty shows The Artistry360." />
      </div>
      <Field label="About the event" as="textarea" rows={6} input={register("description")} error={errors.description?.message} hint="What people are paying to attend, what to expect and what each ticket includes. Line breaks are kept." />
      <Controller
        name="image"
        control={control}
        render={({ field }) => (
          <PhotoField label="Poster image" value={field.value} onChange={field.onChange} error={errors.image?.message} aspect="aspect-square" fit="contain" maxWidth={1600} hint="JPG, PNG or WebP up to 10 MB. Any shape works: portrait, square or wide posters are shown whole." />
        )}
      />
      {newsLink && (
        <Field
          label="News event (optional)"
          options={newsLink.options}
          input={{ value: newsLink.value, onChange: (e) => newsLink.onChange(e.target.value) }}
          hint="Link this to an event in News & Events so its page shows a Get tickets button. Leave empty if it has no news post."
        />
      )}
      {eventPost && (
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border-subtle px-4 py-3">
          <input type="checkbox" checked={eventPost.value} onChange={(e) => eventPost.onChange(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-brand" />
          <span className="flex flex-col gap-0.5">
            <span className="text-sm font-semibold text-text-primary">Also create the event post for this ticket</span>
            <span className="text-xs text-text-muted">Adds a draft Event to News & Events with this title, date and poster, so the event shows a Get tickets button. Publish it there when you are ready.</span>
          </span>
        </label>
      )}
    </div>
  );
}
