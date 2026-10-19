/* Ads */
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck } from "lucide-react";

import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import PageLoader from "@/components/ui/PageLoader";
import PageHeader from "@/StudioDashboard/components/PageHeader";
import Panel from "@/StudioDashboard/components/Panel";
import { adsResource, useDocument } from "@/store/tanstackStore/queries/admin";
import { adsSchema } from "./sections/adsSchema";

// A checkbox with a label and an optional hint under it.
function Toggle({ label, hint, input }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-start gap-3">
      <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-(--color-brand)" {...input} />
      <span>
        <span className="block text-sm text-text-primary">{label}</span>
        {hint && <span className="block text-xs text-text-muted">{hint}</span>}
      </span>
    </label>
  );
}

function AdsForm({ initial, onSave }) {
  const { register, handleSubmit, formState: { errors, isSubmitting, isDirty, isSubmitSuccessful }, reset } = useForm({
    resolver: zodResolver(adsSchema),
    defaultValues: initial,
  });
  // Reset to what was saved, so the form is clean again and the Saved note can show.
  const submit = handleSubmit(async (v) => reset(await onSave(v)));
  // The error message for a dotted field path, e.g. "web.adTagUrl".
  const e = (path) => path.split(".").reduce((o, k) => o?.[k], errors)?.message;

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <Panel title="General">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Toggle label="Show ads on the free tier" hint="Subscribers and pay-per-view buyers never see ads." input={register("general.enabled")} />
          <Field label="Max ads per viewer per hour" type="number" inputMode="numeric" input={register("general.frequencyCapPerHour")} error={e("general.frequencyCapPerHour")} />
        </div>
      </Panel>

      {/* Web Player */}
      <Panel title="Web · Google Ad Manager (IMA)">
        <div className="flex flex-col gap-6">
          <Field label="VAST ad tag URL" type="url" placeholder="https://pubads.g.doubleclick.net/gampad/ads?..." input={register("web.adTagUrl")} error={e("web.adTagUrl")} hint="From the Client's Ad Manager account (MOU 8.5). Empty means no ads on the web." />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <Toggle label="Pre-roll" hint="One ad before the video starts." input={register("web.preroll")} />
            <Field label="Mid-roll every (minutes)" type="number" inputMode="numeric" input={register("web.midrollEveryMinutes")} error={e("web.midrollEveryMinutes")} hint="0 turns mid-rolls off." />
            <Field label="Skippable after (seconds)" type="number" inputMode="numeric" input={register("web.skippableAfterSeconds")} error={e("web.skippableAfterSeconds")} />
          </div>
        </div>
      </Panel>

      {/* Mobile App */}
      <Panel title="Mobile app · Google AdMob">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Field label="Android app ID" placeholder="ca-app-pub-…~…" input={register("app.admobAppIdAndroid")} error={e("app.admobAppIdAndroid")} />
          <Field label="iOS app ID" placeholder="ca-app-pub-…~…" input={register("app.admobAppIdIos")} error={e("app.admobAppIdIos")} />
          <Field label="Android video ad unit" placeholder="ca-app-pub-…/…" input={register("app.videoUnitAndroid")} error={e("app.videoUnitAndroid")} />
          <Field label="iOS video ad unit" placeholder="ca-app-pub-…/…" input={register("app.videoUnitIos")} error={e("app.videoUnitIos")} />
        </div>
      </Panel>

      <div className="flex items-center justify-end gap-4">
        {/* Saved shows until the next edit. */}
        {isSubmitSuccessful && !isDirty && (
          <span role="status" className="flex items-center gap-2 text-sm text-success"><CircleCheck className="h-4 w-4" aria-hidden="true" /> Saved</span>
        )}
        <Button type="submit" loading={isSubmitting} disabled={!isDirty}>Save ad settings</Button>
      </div>
    </form>
  );
}

/** Free-tier advertising on the web player and the app (MOU 3D, 3E). */
export default function StreamingAds() {
  const doc = useDocument(adsResource);
  return (
    <div className="mx-auto w-full max-w-7xl">
      <PageHeader title="Ads" description="Video ads for free members. The ad accounts are The Artistry360's own, so the revenue is paid to you directly." />
      {doc.isLoading || !doc.data ? <PageLoader className="min-h-60" /> : <AdsForm initial={doc.data} onSave={doc.save} />}
    </div>
  );
}
