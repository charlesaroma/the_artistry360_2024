/* Pay-per-view Schedule Fields */
// One title's price over time: early access before the premiere, premiere
// pricing after it, then the standard price. The three prices start from the
// Studio's defaults and can be changed here.
import { useFormContext } from "react-hook-form";

import Field from "@/components/ui/Field";
import { formatUGX } from "@/utils/formatCurrency";
import { RENTAL_HOURS, ppvStage } from "@/utils/streaming";

const day = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function PpvSchedule() {
  const { register, watch, formState: { errors } } = useFormContext();
  const s = watch("access.ppv") ?? {};
  const e = errors.access?.ppv ?? {};
  const valid = s.premiereAt && !Number.isNaN(new Date(s.premiereAt).getTime());
  const start = valid ? new Date(s.premiereAt) : null;
  const end = start && new Date(start.getTime() + Number(s.premiereDays || 0) * 86_400_000);
  const now = valid ? ppvStage({ ppv: { ...s, premiereAt: start.toISOString() } }) : null;

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-white/10 p-4">
      <Field label="Premiere date and time" type="datetime-local" input={register("access.ppv.premiereAt")} error={e.premiereAt?.message} className="max-w-xs" hint="Before this, viewers can watch the trailer and buy early access." />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Field label="Early access (UGX)" type="number" inputMode="numeric" step={500} input={register("access.ppv.earlyUGX")} error={e.earlyUGX?.message} />
        <Field label="Premiere (UGX)" type="number" inputMode="numeric" step={500} input={register("access.ppv.premiereUGX")} error={e.premiereUGX?.message} />
        <Field label="Standard (UGX)" type="number" inputMode="numeric" step={500} input={register("access.ppv.standardUGX")} error={e.standardUGX?.message} />
      </div>
      <Field label="Premiere stage lasts (days)" type="number" inputMode="numeric" input={register("access.ppv.premiereDays")} error={e.premiereDays?.message} className="max-w-xs" />
      {start && (
        <p className="rounded-xl bg-white/5 p-3 text-xs leading-relaxed text-text-secondary">
          Until {day(start)}: <strong>{formatUGX(Number(s.earlyUGX) || 0)}</strong> · then {formatUGX(Number(s.premiereUGX) || 0)} until {day(end)} · then {formatUGX(Number(s.standardUGX) || 0)}.
          {" "}Each purchase can be watched for {RENTAL_HOURS} hours. Right now: {formatUGX(now.priceUGX)}.
        </p>
      )}
    </div>
  );
}
