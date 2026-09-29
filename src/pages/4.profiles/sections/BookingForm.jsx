/* Booking Request Form */
import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Send } from "lucide-react";

import Field from "@/components/ui/Field";
import { useRequestBooking } from "@/store/tanstackStore/queries/site";
import { EMPTY_BOOKING, PROJECT_TYPES, bookingSchema } from "./bookingSchema";

/** The guest's details for one request covering every shortlisted talent. */
export default function BookingForm({ talentIds, onSent }) {
  const requestBooking = useRequestBooking();
  const [serverError, setServerError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(bookingSchema),
    defaultValues: EMPTY_BOOKING,
  });

  const onSubmit = async ({ website, name, email, phone, organisation, projectType, dates, message }) => {
    const details = { name, email, phone, organisation, projectType, dates, message };
    setServerError("");
    // A filled honeypot is a bot: look successful, send nothing.
    if (website) return onSent({ id: "received" });
    try {
      onSent(await requestBooking.mutateAsync({ ...details, talentIds }));
    } catch (err) {
      setServerError(err.message || "That didn't send. Check your connection and try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="Your Name" autoComplete="name" input={register("name")} error={errors.name?.message} />
        <Field label="Organisation (optional)" autoComplete="organization" input={register("organisation")} error={errors.organisation?.message} />
        <Field label="Email" type="email" autoComplete="email" input={register("email")} error={errors.email?.message} />
        <Field label="Phone" type="tel" autoComplete="tel" placeholder="+256 772 000 000" input={register("phone")} error={errors.phone?.message} hint="Email or phone: at least one." />
        <Field label="Project Type" options={PROJECT_TYPES.map((t) => ({ value: t, label: t }))} input={register("projectType")} error={errors.projectType?.message} />
        <Field label="Dates (optional)" placeholder="e.g. November, 3 weeks" input={register("dates")} error={errors.dates?.message} />
      </div>
      <Field label="About the project" as="textarea" rows={5} input={register("message")} error={errors.message?.message} hint="Roles, location, anything that helps us match the right talent." />

      {/* Honeypot: hidden from people and screen readers; bots fill it in */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
        </label>
      </div>

      <label className="flex cursor-pointer items-start gap-3 text-sm text-text-secondary">
        <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-(--color-brand)" {...register("consent")} />
        <span>
          The Artistry360 may contact me about this request. My details are used only for this, never sold, and handled as the{" "}
          <Link to="/privacy" className="font-semibold text-brand underline">Privacy Policy</Link> explains.
        </span>
      </label>
      {errors.consent && <p role="alert" className="-mt-3 text-xs font-semibold text-danger">{errors.consent.message}</p>}

      {serverError && <p role="alert" className="text-sm font-semibold text-danger">{serverError}</p>}
      <button type="submit" disabled={isSubmitting} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-bold uppercase tracking-widest text-black transition-colors hover:bg-brand-light disabled:opacity-60">
        <Send className="h-4 w-4" aria-hidden="true" /> {isSubmitting ? "Sending…" : "Send booking request"}
      </button>
    </form>
  );
}
