/* Campaign Form */
// Creates or edits a campaign. What is saved here is what /voting shows.
import { useState } from "react";
import { Lock } from "lucide-react";

import Field from "@/components/ui/Field";
import PhotoField from "@/StudioDashboard/components/PhotoField";
import CreatableSelect from "@/StudioDashboard/components/CreatableSelect";
import { useAddOption, useOptionLists } from "@/store/tanstackStore/queries/admin";
import { emptyCampaign } from "../../6.shared/campaignFields";

/**
 * `locked`: voting has opened, so the price of a vote and what VIP gives are
 * read-only (the service refuses changes too).
 */
export default function CampaignForm({ initial, locked = false, submitLabel, onSubmit }) {
  const [values, setValues] = useState(() => ({ ...emptyCampaign(), ...initial }));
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
      await onSubmit(Object.fromEntries(Object.keys(emptyCampaign()).map((k) => [k, values[k]])));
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
        <Field label="Voting opens" type="date" input={{ value: values.startDate, onChange: set("startDate") }} hint="From 00:00, Kampala time." />
        <Field label="Voting closes" type="date" input={{ value: values.endDate, onChange: set("endDate") }} hint="At 23:59, Kampala time." />
      </div>

      <fieldset className="rounded-2xl border border-border-subtle p-4">
        <legend className="flex items-center gap-2 px-2 text-xs font-bold uppercase tracking-widest text-text-muted">
          Pricing {locked && <Lock className="h-3.5 w-3.5" aria-hidden="true" />}
        </legend>
        {locked && <p className="mb-4 text-xs text-text-muted">Voting has opened, so prices and VIP votes can't change: everyone pays and gets the same.</p>}
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Vote price (UGX)" type="number" min="1" input={{ value: values.votePriceUGX, onChange: set("votePriceUGX"), disabled: locked }} />
          <Field label="VIP package (UGX)" type="number" min="1" input={{ value: values.vipPriceUGX, onChange: set("vipPriceUGX"), disabled: locked }} />
          <Field label="VIP votes a day" type="number" min="1" max="100" input={{ value: values.vipDailyVotes, onChange: set("vipDailyVotes"), disabled: locked }} />
        </div>
        <div className="mt-4">
          <Field label="VIP perk (optional)" input={{ value: values.vipTicketPerk, onChange: set("vipTicketPerk") }} placeholder="e.g. Grand Finale VIP Ticket" hint="Shown in the VIP offer on /voting." />
        </div>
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
