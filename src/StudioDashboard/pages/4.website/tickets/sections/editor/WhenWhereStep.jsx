/* Ticket Editor › Date and place step */
import { useFormContext } from "react-hook-form";

import Field from "@/components/ui/Field";
import { ticketEndsAt } from "@/store/tanstackStore/queries/admin";

export default function WhenWhereStep() {
  const { register, formState: { errors } } = useFormContext();
  return (
    <div className="flex flex-col gap-6">
      <p className="text-small text-text-muted">All optional: leave them empty for something with no fixed time or place.</p>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Field label="Starts" type="datetime-local" input={register("startsAt")} error={errors.startsAt?.message} />
        {ticketEndsAt && <Field label="Ends (optional)" type="datetime-local" input={register("endsAt")} error={errors.endsAt?.message} hint="For something over several days, like a camp." />}
      </div>
      <Field label="Venue" input={register("venue")} error={errors.venue?.message} placeholder="e.g. Sese Island" />
    </div>
  );
}
