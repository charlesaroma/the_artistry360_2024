/* Title Access And Publishing Fields */
import { useFormContext } from "react-hook-form";

import Field from "@/components/ui/Field";
import { cn } from "@/utils/cn";
import { formatUGX } from "@/utils/formatCurrency";
import { pricingV2 } from "@/store/tanstackStore/queries/admin";
import { ACCESS_TIERS, FEE_PRESETS, isPremiering, localTimeZone } from "@/utils/streaming";
import PremiereFields from "./PremiereFields";

const PUBLISH_CHOICES = [
  { value: "draft", label: "Save as draft", hint: "Only visible in the Studio." },
  { value: "published", label: "Publish now", hint: "Live on stream.theartistry360.com once the video is ready." },
  { value: "scheduled", label: "Schedule", hint: "Goes live automatically at the time you set." },
];

// Radio buttons styled as cards; the real input is visually hidden and the card shows focus.
function RadioCards({ name, options }) {
  const { register, watch } = useFormContext();
  const current = watch(name);
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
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
  const { register, watch, setValue, formState: { errors } } = useFormContext();
  const tier = watch("access.tier");
  const status = watch("publishStatus");
  const price = watch("access.priceUGX");
  const premiereAt = watch("access.premiereAt");

  return (
    <div className="flex flex-col gap-8">
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-xs font-bold uppercase tracking-widest text-text-secondary">Who can watch</legend>
        <RadioCards name="access.tier" options={ACCESS_TIERS} />
        {/* Pay-per-view: one fee, changed whenever the client likes; a premiere date and ticket link are optional extras. */}
        {tier === "ppv" && (
          <>
            <Field
              label="Fee (UGX)"
              type="number"
              inputMode="numeric"
              min={0}
              step={500}
              input={register("access.priceUGX")}
              error={errors.access?.priceUGX?.message}
              hint={Number(price) > 0 ? `Viewers pay ${formatUGX(price)} (plus PesaPal charges) and watch for 24 hours. You can change the fee any time.` : "Paid through PesaPal: MTN MoMo, Airtel Money or card. You can change the fee any time."}
              className="max-w-xs"
            />
            {/* Quick amounts; any other amount can be typed above. */}
            <div className="flex flex-wrap gap-2" role="group" aria-label="Quick fees">
              {FEE_PRESETS.map((fee) => (
                <button
                  key={fee}
                  type="button"
                  onClick={() => setValue("access.priceUGX", fee, { shouldDirty: true, shouldValidate: true })}
                  className={cn("min-h-9 cursor-pointer rounded-full border px-3 text-xs font-bold transition-colors", Number(price) === fee ? "border-brand bg-brand/10 text-brand" : "border-white/10 text-text-secondary hover:border-white/30")}
                >
                  {formatUGX(fee)}
                </button>
              ))}
            </div>
            {pricingV2 && <PremiereFields />}
          </>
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
        {tier === "ppv" && pricingV2 && isPremiering({ premiereAt }) && status !== "published" && (
          <p className="rounded-xl border border-warning/20 bg-warning-muted p-3 text-xs text-warning">
            The premiere is still ahead. People can only watch it early (and see the announcement) when the title is published. A draft or scheduled title is hidden. Choose “Publish now” to announce it and sell it ahead of the premiere.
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
