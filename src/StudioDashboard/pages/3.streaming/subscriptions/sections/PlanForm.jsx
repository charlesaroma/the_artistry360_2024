/* Plan Form */
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import Modal from "@/components/ui/Modal";
import { fromPlanForm, planSchema, toPlanForm } from "./planSchema";

export default function PlanForm({ plan, periods, onClose, onSave }) {
  // Active periods, plus the plan's own if it was since switched off, so editing never loses it.
  const options = periods.filter((p) => p.active || p.id === plan?.interval).map((p) => ({ value: p.id, label: p.name }));
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(planSchema),
    // Benefits are edited as lines of text and turned back into a list on save.
    defaultValues: toPlanForm(plan, options[0]?.value),
  });
  const submit = handleSubmit(async (v) => {
    await onSave(fromPlanForm(v));
    onClose();
  });

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={plan ? `Edit ${plan.name}` : "New Plan"}
      // The buttons sit in the modal footer, so Save calls submit directly.
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={submit} loading={isSubmitting}>Save plan</Button>
        </div>
      }
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-6">
        <Field label="Plan Name" input={register("name")} error={errors.name?.message} />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Field label="Price (UGX)" type="number" inputMode="numeric" step={500} input={register("priceUGX")} error={errors.priceUGX?.message} />
          <Field label="Billed" options={options} input={register("interval")} error={errors.interval?.message} />
        </div>
        <Field label="Benefits" as="textarea" rows={4} input={register("benefits")} hint="One per line. Shown on the pricing cards." />
        <div className="flex flex-col gap-3">
          <label className="flex min-h-11 cursor-pointer items-center gap-3">
            <input type="checkbox" className="h-5 w-5 accent-(--color-brand)" {...register("active")} />
            <span className="text-sm text-text-primary">On sale (visible on the pricing page)</span>
          </label>
          <label className="flex min-h-11 cursor-pointer items-center gap-3">
            <input type="checkbox" className="h-5 w-5 accent-(--color-brand)" {...register("highlight")} />
            <span className="text-sm text-text-primary">Highlight as the recommended plan</span>
          </label>
        </div>
      </form>
    </Modal>
  );
}
