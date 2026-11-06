/* Title Access And Publishing Fields */
import { useFormContext } from "react-hook-form";

import Field from "@/components/ui/Field";
import { cn } from "@/utils/cn";
import { formatUGX } from "@/utils/formatCurrency";
import { pricingV2 } from "@/store/tanstackStore/queries/admin";
import { ACCESS_TIERS, localTimeZone } from "@/utils/streaming";
import PpvSchedule from "./PpvSchedule";

// How a pay-per-view film is priced (with pricingV2).
const PRICING_CHOICES = [
  { value: "premiere", label: "Premiere pricing", hint: "Early access before the premiere, then the premiere price, then a standard price." },
  { value: "fixed", label: "Fixed price", hint: "One price, always." },
];

const PUBLISH_CHOICES = [
  { value: "draft", label: "Save as draft", hint: "Only visible in the Studio." },
  { value: "published", label: "Publish now", hint: "Live on stream.theartistry360.com once the video is ready." },
  { value: "scheduled", label: "Schedule", hint: "Goes live automatically at the time you set." },
];

// Radio buttons styled as cards; the real input is visually hidden and the card shows focus.
function RadioCards({ name, options, className = "sm:grid-cols-3" }) {
  const { register, watch } = useFormContext();
  const current = watch(name);
  return (
    <div className={cn("grid grid-cols-1 gap-3", className)}>
      {options.map((o) => (
        <label
          key={o.value}
          className={cn(
            "flex min-h-11 cursor-pointer flex-col gap-1 rounded-xl border p-4 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-brand",
            current === o.value ? "border-brand bg-brand/10" : "border-white/10 hover:border-white/30",
          )}
        >
          <input type="radio" value={o.value} className="sr-only" {...register(name)} />
          <span className="text-sm font-bold text-text-primary">{o.label}</span>
          <span className="text-xs text-text-muted">{o.hint}</span>
        </label>
      ))}
    </div>
  );
}

export default function AccessFields({ videoReady = true }) {
  const { register, watch, formState: { errors } } = useFormContext();
  const tier = watch("access.tier");
  const status = watch("publishStatus");
  const price = watch("access.priceUGX");
  const premiere = tier === "ppv" && pricingV2 && watch("access.pricing") === "premiere";

  return (
    <div className="flex flex-col gap-8">
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-xs font-bold uppercase tracking-widest text-text-secondary">Who can watch</legend>
        <RadioCards name="access.tier" options={ACCESS_TIERS} />
        {/* Pay-per-view: premiere pricing (stages) or one fixed price; against an API without stages, always one price. */}
        {tier === "ppv" && pricingV2 && (
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-1 text-xs font-bold uppercase tracking-widest text-text-secondary">Pricing</legend>
            <RadioCards name="access.pricing" options={PRICING_CHOICES} className="sm:grid-cols-2" />
          </fieldset>
        )}
        {premiere && <PpvSchedule />}
        {tier === "ppv" && !premiere && (
          <Field
            label="Price (UGX)"
            type="number"
            inputMode="numeric"
            min={0}
            step={500}
            input={register("access.priceUGX")}
            error={errors.access?.priceUGX?.message}
            hint={Number(price) > 0 ? `Viewers pay ${formatUGX(price)} through PesaPal.` : "Paid through PesaPal: MTN MoMo, Airtel Money or card."}
            className="max-w-xs"
          />
        )}
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-xs font-bold uppercase tracking-widest text-text-secondary">Publishing</legend>
        <RadioCards name="publishStatus" options={PUBLISH_CHOICES} />
        {/* Release time is in the editor's local time zone, which the hint names. */}
        {status === "scheduled" && (
          <Field label="Release at" type="datetime-local" input={register("releaseAt")} error={errors.releaseAt?.message} hint={`Your time zone: ${localTimeZone()}.`} className="max-w-xs" />
        )}
        {/* Early access sells the film before its premiere, so the title must already be live. */}
        {premiere && status !== "published" && (
          <p className="rounded-xl border border-warning/20 bg-warning-muted p-3 text-xs text-warning">
            Early access (before the premiere) only works when the title is published. A draft or scheduled title is hidden, so nobody can buy it early. Choose “Publish now” to sell it ahead of the premiere.
          </p>
        )}
        {/* Publishing ahead of the video is allowed; say it waits for the video. */}
        {status !== "draft" && !videoReady && (
          <p className="rounded-xl border border-info/20 bg-info-muted p-3 text-xs text-info">
            The video is still uploading or processing. The title will not appear on the streaming site until it is ready.
          </p>
        )}
      </fieldset>

      <label className="flex min-h-11 cursor-pointer items-center gap-3">
        <input type="checkbox" className="h-5 w-5 accent-(--color-brand)" {...register("featured")} />
        <span className="text-sm text-text-primary">Feature on the streaming home page</span>
      </label>
    </div>
  );
}
