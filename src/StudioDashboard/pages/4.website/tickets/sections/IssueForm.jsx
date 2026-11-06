/* Issue Tickets Form */
// Give free tickets to a guest, the cast or press. No payment; each one is
// marked "Complimentary" with the reason, so the books still add up.
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import { MAX_TICKETS_PER_ORDER } from "@/utils/tickets";

const schema = z.object({
  typeId: z.string().min(1, "Choose a ticket type."),
  qty: z.coerce.number().int("Whole tickets only.").min(1, "At least 1.").max(MAX_TICKETS_PER_ORDER, `Up to ${MAX_TICKETS_PER_ORDER} at a time.`),
  name: z.string().trim().min(2, "Enter the guest's name.").max(80),
  email: z.union([z.literal(""), z.string().trim().email("Enter a valid email, or leave it empty.")]),
  phone: z.string().trim().max(20),
  note: z.string().trim().min(3, "Say why: e.g. Cast guest, Press, Sponsor.").max(120),
});

export default function IssueForm({ event, onIssue, onCancel }) {
  const [problem, setProblem] = useState("");
  const [saving, setSaving] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { typeId: event.types[0]?.id ?? "", qty: 1, name: "", email: "", phone: "", note: "" },
  });

  const submit = handleSubmit(async (v) => {
    setSaving(true);
    setProblem("");
    try {
      await onIssue(v);
    } catch (e) {
      setProblem(e?.message || "That did not save. Try again.");
      setSaving(false);
    }
  });

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <div className="grid grid-cols-3 gap-3">
        <Field label="Type" className="col-span-2" options={event.types.map((t) => ({ value: t.id, label: t.name }))} input={register("typeId")} error={errors.typeId?.message} />
        <Field label="How many" type="number" inputMode="numeric" input={register("qty")} error={errors.qty?.message} />
      </div>
      <Field label="Guest's name" autoComplete="off" input={register("name")} error={errors.name?.message} />
      <Field label="Why (shown in the sales list)" input={register("note")} error={errors.note?.message} placeholder="Cast guest, Press, Sponsor…" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Email (optional)" type="email" input={register("email")} error={errors.email?.message} hint="The codes are emailed here." />
        <Field label="Phone (optional)" type="tel" inputMode="tel" input={register("phone")} error={errors.phone?.message} />
      </div>
      {problem && <p role="alert" className="text-sm font-semibold text-danger">{problem}</p>}
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={saving}>Issue tickets</Button>
      </div>
    </form>
  );
}
