/* Contestants Panel */
// A campaign's contestants: exactly who appears on its /voting leaderboard. Each can carry an audition video
// (a YouTube link), which a registration fee unlocks on /voting when the campaign charges one (docs/21).
import { useState } from "react";
import { ListPlus, Pencil, Plus, Trash2, User, Video } from "lucide-react";

import Field from "@/components/ui/Field";
import BulkAdd from "@/components/dashboard/BulkAddContestants";
import PhotoField from "@/components/dashboard/PhotoField";
import { nameFromFile } from "@/utils/contestantList";
import { youtubeId } from "@/utils/video";
import { useContestants, votingRegistration } from "@/store/tanstackStore/queries/admin";

const blank = { fullName: "", photo: "", bio: "", auditionUrl: "" };

/** What the form saves; the video link only once the server takes it (docs/21). */
const fieldsOf = ({ fullName, photo, bio, auditionUrl }) => ({ fullName, photo, bio, ...(votingRegistration ? { auditionUrl: auditionUrl.trim() } : {}) });

/** `fee`: the campaign's registration fee (null or 0: none), to show who has paid. */
export default function ContestantsPanel({ campaignId, fee }) {
  const contestants = useContestants(campaignId);
  // null: closed; "new": adding; otherwise the id of the contestant being edited.
  const [editing, setEditing] = useState(null);
  const [bulk, setBulk] = useState(false);
  const [form, setForm] = useState(blank);
  const [error, setError] = useState("");
  const charges = votingRegistration && fee > 0;

  // Run a change and show its error in the panel; true when it worked.
  const run = async (action) => {
    setError("");
    try {
      await action();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const open = (contestant) => {
    setError("");
    setEditing(contestant ? contestant.id : "new");
    setForm(contestant ? { fullName: contestant.fullName, photo: contestant.photo ?? "", bio: contestant.bio ?? "", auditionUrl: contestant.auditionUrl ?? "" } : blank);
  };
  const close = () => {
    setEditing(null);
    setForm(blank);
    setError("");
  };

  const badLink = votingRegistration && form.auditionUrl.trim() !== "" && !youtubeId(form.auditionUrl.trim());
  const save = async (e) => {
    e.preventDefault();
    if (badLink) return;
    const data = fieldsOf(form);
    if (await run(() => (editing === "new" ? contestants.create({ campaignId, ...data }) : contestants.update(editing, data)))) close();
  };

  return (
    <section aria-labelledby="contestants-heading" className="rounded-2xl border border-border-subtle">
      <div className="flex items-center justify-between border-b border-border-subtle px-4 py-3">
        <h3 id="contestants-heading" className="text-sm font-bold text-text-primary">Contestants ({contestants.items.length})</h3>
        {!editing && (
          <div className="flex gap-1">
            <button type="button" onClick={() => setBulk(true)} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-3 text-sm font-bold text-brand hover:bg-brand/10">
              <ListPlus className="h-4 w-4" aria-hidden="true" /> Add many
            </button>
            <button type="button" onClick={() => open(null)} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-3 text-sm font-bold text-brand hover:bg-brand/10">
              <Plus className="h-4 w-4" aria-hidden="true" /> Add
            </button>
          </div>
        )}
      </div>

      {error && <p role="alert" className="m-4 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>}

      {/* Contestant Form: adds one, or edits the one chosen, until saved or cancelled. */}
      {editing && (
        <form onSubmit={save} className="flex flex-col gap-4 border-b border-border-subtle p-4" noValidate>
          <p className="text-xs font-bold uppercase tracking-widest text-text-muted">{editing === "new" ? "New contestant" : "Edit contestant"}</p>
          <Field label="Full name" input={{ value: form.fullName, onChange: (e) => setForm((f) => ({ ...f, fullName: e.target.value })) }} hint="Public: voting shows full names." />
          <PhotoField label="Photo" value={form.photo} onChange={(photo, fileName) => setForm((f) => ({ ...f, photo, fullName: f.fullName.trim() || !fileName ? f.fullName : nameFromFile(fileName) }))} aspect="aspect-[4/5]" maxWidth={600} hint="If the name is empty, it is taken from the photo's file name." />
          <Field label="Short bio (optional)" as="textarea" rows={2} input={{ value: form.bio, onChange: (e) => setForm((f) => ({ ...f, bio: e.target.value })) }} />
          {votingRegistration && (
            <Field
              label="Audition video (YouTube link, optional)"
              input={{ value: form.auditionUrl, onChange: (e) => setForm((f) => ({ ...f, auditionUrl: e.target.value })), inputMode: "url" }}
              placeholder="https://youtu.be/…"
              error={badLink ? "That isn't a YouTube video link. Copy it from YouTube's Share button (youtu.be/… or youtube.com/watch?v=…)." : undefined}
              hint={
                charges
                  ? "Upload it to YouTube as Unlisted. /voting never shows this link: the video unlocks once someone pays this campaign's registration fee for this student."
                  : "Upload it to YouTube as Unlisted. This campaign has no registration fee, so the video plays freely on /voting."
              }
            />
          )}
          <div className="flex gap-2">
            <button type="submit" disabled={contestants.busy || badLink} className="min-h-11 flex-1 cursor-pointer rounded-xl bg-brand text-sm font-bold text-surface-primary hover:bg-brand-light disabled:cursor-not-allowed disabled:opacity-60">
              {editing === "new" ? "Add contestant" : "Save changes"}
            </button>
            <button type="button" onClick={close} className="min-h-11 flex-1 cursor-pointer rounded-xl border border-border-subtle text-sm font-bold text-text-secondary hover:bg-surface-card">Cancel</button>
          </div>
        </form>
      )}

      {/* Contestant List: numbered in the order they were added. */}
      {contestants.isLoading ? (
        <p className="p-4 text-sm text-text-muted">Loading…</p>
      ) : contestants.items.length === 0 ? (
        <p className="p-4 text-sm text-text-muted">No contestants yet. A campaign needs at least 2 before it can be published.</p>
      ) : (
        <ul className="divide-y divide-border-subtle">
          {contestants.items.map((c) => (
            <li key={c.id} className="flex items-center gap-3 px-4 py-3">
              <span className="w-7 shrink-0 font-mono text-xs font-bold text-text-muted">#{c.number}</span>
              <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full border border-border-subtle bg-surface-card">
                {c.photo ? <img src={c.photo} alt="" className="h-full w-full object-cover" /> : <User className="h-4 w-4 text-text-muted" aria-hidden="true" />}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="flex items-center gap-1.5 truncate text-sm font-semibold text-text-primary">
                  {c.fullName}
                  {votingRegistration && c.auditionUrl && <Video className="h-3.5 w-3.5 shrink-0 text-brand" aria-label="Has an audition video" />}
                </span>
                {/* Registration: who has paid, so nobody chases a fee already settled. */}
                {charges && (
                  <span className={`text-xs font-semibold ${c.registrationPaidAt ? "text-success" : "text-text-muted"}`}>
                    {c.registrationPaidAt ? `Fee paid ${new Date(c.registrationPaidAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}` : "Fee not paid"}
                  </span>
                )}
              </span>
              <span className="shrink-0 font-mono text-xs tabular-nums text-text-secondary">{c.votes.toLocaleString()} votes</span>
              <button
                type="button"
                onClick={() => open(c)}
                disabled={contestants.busy || Boolean(editing)}
                aria-label={`Edit ${c.fullName}`}
                className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-xl text-text-muted hover:bg-brand/10 hover:text-brand disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => run(() => contestants.remove(c.id))}
                disabled={contestants.busy}
                aria-label={`Remove ${c.fullName}`}
                // The service refuses to remove a contestant with votes; the tooltip says why first.
                title={c.votes > 0 ? "Contestants with votes can't be removed" : undefined}
                className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-xl text-text-muted hover:bg-danger/10 hover:text-danger disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <BulkAdd isOpen={bulk} onClose={() => setBulk(false)} onAdd={(rows) => contestants.createMany(rows.map((r) => ({ campaignId, ...r })))} />
    </section>
  );
}
