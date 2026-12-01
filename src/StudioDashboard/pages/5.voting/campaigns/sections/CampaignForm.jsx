/* Campaign Form */
// Creates or edits a campaign. What is saved here is what /voting shows.
import { useState } from "react";

import Field from "@/components/ui/Field";
import PhotoField from "@/components/dashboard/PhotoField";
import CreatableSelect from "@/StudioDashboard/components/CreatableSelect";
import { registrationFee, useAddOption, useOptionLists, votingRegistration } from "@/store/tanstackStore/queries/admin";
import { emptyCampaign } from "../../shared/campaignFields";
import { closesAtLabel, opensAtLabel } from "@/utils/voting";

/**
 * `live`: voting has opened. Prices and VIP votes can still change; the form
 * says a change only reaches new purchases (orders and VIP passes keep theirs).
 */
export default function CampaignForm({ initial, live = false, submitLabel, onSubmit }) {
  const [values, setValues] = useState(() => ({ ...emptyCampaign(), ...initial, registrationFeeUGX: initial?.registrationFeeUGX ?? "" }));
  const { votingCategories } = useOptionLists();
  const addCategory = useAddOption("votingCategories");
  const categories = [...new Set([...votingCategories, values.category].filter(Boolean))].map((c) => ({ value: c, label: c }));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e?.target ? (e.target.type === "checkbox" ? e.target.checked : e.target.value) : e }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      // Only what this form edits: never the computed figures it was opened with.
      const fields = Object.fromEntries(Object.keys(emptyCampaign()).map((k) => [k, values[k]]));
      // Empty is no fee. Until the server has the fee (docs/21), it isn't sent at all.
      if (votingRegistration) fields.registrationFeeUGX = registrationFee(fields.registrationFeeUGX);
      else delete fields.registrationFeeUGX;
      await onSubmit(fields);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
      <Field label="Campaign title" input={{ value: values.title, onChange: set("title"), required: true }} placeholder="e.g. Rising Star: Monologue Challenge" />
      <Field label="Description" as="textarea" rows={3} input={{ value: values.description, onChange: set("description") }} hint="One or two lines under the title on /voting." />

      <div className="grid gap-4 sm:grid-cols-2">
        <CreatableSelect label="Category" noun="category" value={values.category} onChange={set("category")} options={categories} onCreate={addCategory} />
        <Field label="Organiser" input={{ value: values.organizer, onChange: set("organizer") }} hint="Shown on the campaign card." />
      </div>
      <Field
        label="Organiser badge"
        as="select"
        input={{ value: values.organizerBadge, onChange: set("organizerBadge") }}
        options={[{ value: "official", label: "Official (The Artistry360)" }, { value: "verified", label: "Verified partner" }]}
      />

      <PhotoField label="Cover image" value={values.image} onChange={set("image")} aspect="aspect-video" maxWidth={1200} hint="16:9. The campaign card and the top of its page." />

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Voting opens" type="date" input={{ value: values.startDate, onChange: set("startDate") }} hint={`${opensAtLabel(values.startTime)}, Kampala time.`} />
        <Field label="Voting closes" type="date" input={{ value: values.endDate, onChange: set("endDate") }} hint={`${closesAtLabel(values.endTime)}, Kampala time.`} />
        <Field label="Opening time (optional)" type="time" input={{ value: values.startTime ?? "", onChange: set("startTime") }} hint="Empty: 00:00." />
        <Field label="Closing time (optional)" type="time" input={{ value: values.endTime ?? "", onChange: set("endTime") }} hint="Empty: 23:59." />
      </div>

      <fieldset className="rounded-2xl border border-border-subtle p-4">
        <legend className="flex items-center gap-2 px-2 text-xs font-bold uppercase tracking-widest text-text-muted">
          Pricing
        </legend>
        {live && <p className="mb-4 text-xs text-text-muted">Voting has opened. A new price or VIP package applies to purchases from now on: votes and VIP passes already bought keep what was paid for.</p>}
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Vote price (UGX)" type="number" min="1" input={{ value: values.votePriceUGX, onChange: set("votePriceUGX") }} />
          <Field label="VIP package (UGX)" type="number" min="1" input={{ value: values.vipPriceUGX, onChange: set("vipPriceUGX") }} />
          <Field label="VIP votes a day" type="number" min="1" max="100" input={{ value: values.vipDailyVotes, onChange: set("vipDailyVotes") }} />
        </div>
        <div className="mt-4">
          <Field label="VIP perk (optional)" input={{ value: values.vipTicketPerk, onChange: set("vipTicketPerk") }} placeholder="e.g. Grand Finale VIP Ticket" hint="Shown in the VIP offer on /voting." />
        </div>
        {votingRegistration && (
          <div className="mt-4">
            <Field
              label="Registration fee (UGX, optional)"
              type="number"
              min="0"
              step="1"
              input={{ value: values.registrationFeeUGX ?? "", onChange: set("registrationFeeUGX") }}
              placeholder="e.g. 20000"
              hint="This school's fee, paid once per student on /voting by anyone (a parent, a relative). It unlocks that student's audition video for everyone. Leave empty for no fee: the videos then play freely."
            />
          </div>
        )}
      </fieldset>

      <label className="flex cursor-pointer items-center gap-3 text-sm text-text-secondary">
        <input type="checkbox" checked={values.featured} onChange={set("featured")} className="h-5 w-5 accent-brand" />
        Feature this campaign at the top of /voting while it's live
      </label>

      {error && <p role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>}

      <button type="submit" disabled={saving} className="mt-1 w-full cursor-pointer rounded-xl bg-brand py-3 text-sm font-bold uppercase tracking-widest text-surface-primary transition-colors hover:bg-brand-light disabled:cursor-wait disabled:opacity-60">
        {saving ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
