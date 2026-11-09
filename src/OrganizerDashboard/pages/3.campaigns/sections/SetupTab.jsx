/* Setup Tab */
import { useState } from "react";
import { Lock } from "lucide-react";

import PhotoField from "@/components/dashboard/PhotoField";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import { useUpdateMyCampaign } from "@/store/tanstackStore/queries/organizer";
import { formatUGX } from "@/utils/formatCurrency";
import BannerPreview from "./BannerPreview";
import { closesAtLabel, opensAtLabel } from "@/utils/voting";

const FIELDS = ["title", "description", "category", "image", "logo", "startDate", "endDate", "startTime", "endTime", "prize", "rules"];
const CATEGORIES = ["Acting", "Beauty", "Pageant", "Dance", "Music", "Film", "Fashion", "Sports", "School", "Awards", "Talent show"];
const pick = (c) => Object.fromEntries(FIELDS.map((k) => [k, c[k] ?? ""]));

/**
 * What voters see: title, banner, logo, dates, prize and rules. Saved in one
 * go; the preview shows the /voting card as it will look. Dates lock once
 * voting opens, and prices are set with The Artistry360.
 */
export default function SetupTab({ campaign: c }) {
  const [values, setValues] = useState(() => pick(c));
  const { save, busy } = useUpdateMyCampaign(c.id);
  const [error, setError] = useState("");
  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e?.target ? e.target.value : e }));
  const dirty = FIELDS.some((k) => (values[k] ?? "") !== (c[k] ?? ""));
  const datesLocked = c.publishStatus === "published" && c.status !== "upcoming";

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const saved = await save(values);
      setValues(pick(saved));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]" noValidate>
      <div className="flex flex-col gap-6">
        <Field label="Campaign title" input={{ value: values.title, onChange: set("title"), maxLength: 90 }} placeholder="e.g. Miss Tourism Uganda 2027: People's Choice" />
        <Field label="Description" as="textarea" rows={3} input={{ value: values.description, onChange: set("description"), maxLength: 280 }} hint="One or two lines under the title. What are people voting for?" />
        <Field label="Category" input={{ value: values.category, onChange: set("category"), list: "organizer-categories" }} hint="Pick one or type your own." />
        <datalist id="organizer-categories">{CATEGORIES.map((x) => <option key={x} value={x} />)}</datalist>

        <PhotoField label="Banner image" value={values.image} onChange={set("image")} aspect="aspect-video" maxWidth={1200} hint="Wide (16:9), at least 1200 × 675. The campaign card and the top of its page." />
        <PhotoField label="Your logo (optional)" value={values.logo} onChange={set("logo")} aspect="aspect-square" maxWidth={400} hint="Square. Shown next to your name on the campaign page. Leave empty to use your account logo." />

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-text-secondary">Voting dates {datesLocked && <Lock className="h-3.5 w-3.5" aria-hidden="true" />}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Opens" type="date" input={{ value: values.startDate, onChange: set("startDate"), disabled: datesLocked }} hint={`${opensAtLabel(values.startTime)}, Kampala time.`} />
            <Field label="Closes" type="date" input={{ value: values.endDate, onChange: set("endDate"), disabled: datesLocked }} hint={`${closesAtLabel(values.endTime)}, Kampala time.`} />
            <Field label="Opening time (optional)" type="time" input={{ value: values.startTime ?? "", onChange: set("startTime"), disabled: datesLocked }} hint="Empty: 00:00." />
            <Field label="Closing time (optional)" type="time" input={{ value: values.endTime ?? "", onChange: set("endTime"), disabled: datesLocked }} hint="Empty: 23:59." />
          </div>
          {datesLocked && <p className="text-xs text-text-muted">Voting has opened, so the dates are fixed. Contact the team if they must change.</p>}
        </fieldset>

        <Field label="Prize (optional)" input={{ value: values.prize, onChange: set("prize"), maxLength: 300 }} placeholder="e.g. UGX 5,000,000 and a modelling contract" hint="What the winner gets. Shown on the campaign page." />
        <Field label="How it works (optional)" as="textarea" rows={5} input={{ value: values.rules, onChange: set("rules"), maxLength: 2000 }} hint="Your rules in plain words: who can vote, how the winner is decided, any judges' share." />

        <div className="rounded-2xl border border-white/8 p-4">
          <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-text-secondary"><Lock className="h-3.5 w-3.5" aria-hidden="true" /> Pricing, set with The Artistry360</p>
          <dl className="grid grid-cols-3 gap-3 text-sm">
            <div><dt className="text-text-muted">One vote</dt><dd className="font-mono font-bold text-text-primary">{formatUGX(c.votePriceUGX)}</dd></div>
            <div><dt className="text-text-muted">VIP package</dt><dd className="font-mono font-bold text-text-primary">{formatUGX(c.vipPriceUGX)}</dd></div>
            <div><dt className="text-text-muted">VIP votes a day</dt><dd className="font-mono font-bold text-text-primary">{c.vipDailyVotes}</dd></div>
          </dl>
        </div>

        {error && <p role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>}
        {/* Floats while there are unsaved changes, so Save is never far away. */}
        <div className={dirty ? "sticky bottom-24 z-10 md:bottom-4" : ""}>
          <Button type="submit" loading={busy} disabled={!dirty} className={dirty ? "w-full shadow-2xl sm:w-auto" : "w-full sm:w-auto"}>{dirty ? "Save changes" : "All changes saved"}</Button>
        </div>
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <BannerPreview values={values} campaign={c} />
      </aside>
    </form>
  );
}
