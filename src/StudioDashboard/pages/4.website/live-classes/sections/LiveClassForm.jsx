/* Live Class Form */
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import Modal from "@/components/ui/Modal";
import { ACCESS_TIERS } from "@/utils/streaming";
import { liveClassSchema } from "./liveClassSchema";

// A stored ISO time as the value a datetime-local input expects, in the editor's own time zone.
const toLocal = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export default function LiveClassForm({ initial, onClose, onSave }) {
  const { register, control, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(liveClassSchema),
    defaultValues: {
      title: initial?.title ?? "",
      instructor: initial?.instructor ?? "",
      startsAt: toLocal(initial?.startsAt),
      durationMinutes: initial?.durationMinutes ?? 60,
      tier: initial?.tier ?? "subscription",
      priceUGX: initial?.priceUGX ?? 0,
      description: initial?.description ?? "",
      recordReplay: initial?.recordReplay ?? true,
    },
  });

  const tier = useWatch({ control, name: "tier" });

  const submit = handleSubmit(async (v) => {
    // Back to ISO for storage; only pay-per-view keeps a price.
    await onSave({ ...v, startsAt: new Date(v.startsAt).toISOString(), priceUGX: v.tier === "ppv" ? v.priceUGX : 0 });
    onClose();
  });

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={initial ? "Edit Live Class" : "Schedule Live Class"}
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={submit} loading={isSubmitting}>{initial ? "Save" : "Schedule"}</Button>
        </div>
      }
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-6">
        <Field label="Class Title" input={register("title")} error={errors.title?.message} />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Field label="Instructor" input={register("instructor")} error={errors.instructor?.message} />
          <Field label="Access" options={ACCESS_TIERS} input={register("tier")} />
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Field label="Starts At" type="datetime-local" input={register("startsAt")} error={errors.startsAt?.message} />
          <Field label="Duration (minutes)" type="number" inputMode="numeric" input={register("durationMinutes")} error={errors.durationMinutes?.message} />
        </div>
        {/* Price only for pay-per-view. */}
        {tier === "ppv" && (
          <Field label="Price (UGX)" type="number" inputMode="numeric" step={500} input={register("priceUGX")} error={errors.priceUGX?.message} className="max-w-xs" />
        )}
        <Field label="Description" as="textarea" rows={3} input={register("description")} error={errors.description?.message} />
        <label className="flex min-h-11 cursor-pointer items-center gap-3">
          <input type="checkbox" className="h-5 w-5 accent-(--color-brand)" {...register("recordReplay")} />
          <span className="text-sm text-text-primary">Record and add the replay to the library when the class ends</span>
        </label>
      </form>
    </Modal>
  );
}
